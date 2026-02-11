import amadeusService from './amadeus.service.js';
import rapidapiService from './rapidapi.service.js';

class FlightService {
  /**
   * 검색 파라미터 검증
   * @param {Object} params - 검색 파라미터
   * @throws {Error} 검증 실패 시
   */
  validateSearchParams(params) {
    const { origin, destination, departureDate, adults } = params;

    if (!origin || typeof origin !== 'string') {
      throw new Error('출발지(origin)는 필수입니다.');
    }

    if (!destination || typeof destination !== 'string') {
      throw new Error('도착지(destination)는 필수입니다.');
    }

    if (!departureDate || typeof departureDate !== 'string') {
      throw new Error('출발 날짜(departureDate)는 필수입니다.');
    }

    // 날짜 형식 검증 (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(departureDate)) {
      throw new Error('출발 날짜는 YYYY-MM-DD 형식이어야 합니다.');
    }

    if (params.returnDate && !dateRegex.test(params.returnDate)) {
      throw new Error('귀국 날짜는 YYYY-MM-DD 형식이어야 합니다.');
    }

    // 날짜가 과거인지 확인
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const depDate = new Date(departureDate);
    if (depDate < today) {
      throw new Error('출발 날짜는 오늘 이후여야 합니다.');
    }

    if (params.returnDate && new Date(params.returnDate) < depDate) {
      throw new Error('귀국 날짜는 출발 날짜 이후여야 합니다.');
    }

    const adultsNum = parseInt(adults, 10);
    if (isNaN(adultsNum) || adultsNum < 1 || adultsNum > 9) {
      throw new Error('성인 수는 1명 이상 9명 이하여야 합니다.');
    }

    if (params.children) {
      const childrenNum = parseInt(params.children, 10);
      if (isNaN(childrenNum) || childrenNum < 0 || childrenNum > 9) {
        throw new Error('어린이 수는 0명 이상 9명 이하여야 합니다.');
      }
    }
  }

  /**
   * 예매 링크 생성
   * @param {Object} params - 검색 파라미터
   * @returns {Object} 예매 링크들
   */
  generateBookingLinks(params) {
    const origin = params.origin.toUpperCase();
    const destination = params.destination.toUpperCase();
    const departureDate = params.departureDate;
    const returnDate = params.returnDate;
    
    // 날짜 형식 변환 (YYYY-MM-DD -> YYYYMMDD)
    const formatDateForURL = (dateStr) => {
      return dateStr.replace(/-/g, '');
    };
    
    // 구글 플라이트 링크 생성
    let googleFlightsUrl = `https://www.google.com/travel/flights?q=Flights%20${origin}%20to%20${destination}%20on%20${departureDate}`;
    if (returnDate) {
      googleFlightsUrl += `%20returning%20${returnDate}`;
    }
    
    // 스카이스캐너 링크 생성
    const depDate = formatDateForURL(departureDate);
    let skyscannerUrl = `https://www.skyscanner.co.kr/transport/flights/${origin.toLowerCase()}/${destination.toLowerCase()}/${depDate}/`;
    if (returnDate) {
      const retDate = formatDateForURL(returnDate);
      skyscannerUrl = `https://www.skyscanner.co.kr/transport/flights/${origin.toLowerCase()}/${destination.toLowerCase()}/${depDate}/${retDate}/`;
    }
    
    return {
      googleFlights: googleFlightsUrl,
      skyscanner: skyscannerUrl
    };
  }

  /**
   * 항공편 검색 및 가격 정렬 (테스트용 간소화 버전)
   * @param {Object} params - 검색 파라미터
   * @param {string} params.source - 검색 소스 ('amadeus' 또는 'rapidapi', 기본값: 'amadeus')
   * @returns {Promise<Array>} 정렬된 항공편 목록
   */
  async searchFlights(params) {
    // source 파라미터 추출
    const { source = 'amadeus', ...searchParams } = params;
    
    console.log(`[searchFlights] 검색 소스: ${source}`);

    // 기본 검증만 수행
    if (!searchParams.origin || !searchParams.destination || !searchParams.departureDate) {
      throw new Error('출발지, 도착지, 출발날짜는 필수입니다.');
    }

    // IATA 코드로 변환 (대문자로 변환)
    const apiParams = {
      originLocationCode: searchParams.origin.toUpperCase().trim(),
      destinationLocationCode: searchParams.destination.toUpperCase().trim(),
      departureDate: searchParams.departureDate,
      adults: parseInt(searchParams.adults, 10) || 1
    };

    if (searchParams.returnDate) {
      apiParams.returnDate = searchParams.returnDate;
    }

    if (searchParams.children && parseInt(searchParams.children, 10) > 0) {
      apiParams.children = parseInt(searchParams.children, 10);
    }

    // 예매 링크 생성
    const bookingLinks = this.generateBookingLinks(searchParams);
    console.log('[searchFlights] 생성된 예매 링크:', bookingLinks);
    console.log('[searchFlights] bookingLinks 타입:', typeof bookingLinks);
    console.log('[searchFlights] bookingLinks 내용:', JSON.stringify(bookingLinks, null, 2));

    // source에 따라 다른 API 호출
    let flightOffers;
    if (source === 'rapidapi') {
      console.log('[searchFlights] RapidAPI 서비스 호출');
      flightOffers = await rapidapiService.searchFlightOffers(apiParams);
    } else {
      console.log('[searchFlights] Amadeus 서비스 호출');
      flightOffers = await amadeusService.searchFlightOffers(apiParams);
    }

    if (!flightOffers || !Array.isArray(flightOffers) || flightOffers.length === 0) {
      return [];
    }

    // 가격 순으로 정렬 (오름차순) - 최대 5개만 반환
    const sortedFlights = flightOffers
      .sort((a, b) => {
        const priceA = parseFloat(a.price?.total || a.price?.grandTotal || 0) || 0;
        const priceB = parseFloat(b.price?.total || b.price?.grandTotal || 0) || 0;
        return priceA - priceB;
      })
      .slice(0, 5); // 테스트용으로 최대 5개만

    // 간단한 응답 형식으로 변환 (예매 링크 포함)
    const formattedFlights = sortedFlights.map(offer => {
      // 디버깅: 좌석 정보 로깅
      if (offer.numberOfBookableSeats !== undefined) {
        console.log(`항공편 ${offer.id}: 잔여 좌석 = ${offer.numberOfBookableSeats}`);
      }
      return this.formatFlightOffer(offer, bookingLinks, source);
    });
    
    return formattedFlights;
  }

  /**
   * Amadeus/RapidAPI 응답을 클라이언트용 형식으로 변환 (간소화 버전)
   * @param {Object} offer - 항공편 오퍼 (Amadeus 또는 RapidAPI 형식)
   * @param {Object} bookingLinks - 예매 링크들
   * @param {string} source - 검색 소스 ('amadeus' 또는 'rapidapi')
   * @returns {Object} 포맷된 항공편 정보
   */
  formatFlightOffer(offer, bookingLinks = {}, source = 'amadeus') {
    try {
      // 디버깅: 함수 시작 시점의 bookingLinks 확인
      console.log(`[formatFlightOffer] 항공편 ${offer.id} - 받은 bookingLinks:`, bookingLinks);
      console.log(`[formatFlightOffer] bookingLinks 타입:`, typeof bookingLinks);
      console.log(`[formatFlightOffer] bookingLinks 내용:`, JSON.stringify(bookingLinks, null, 2));

      const itineraries = offer.itineraries || [];
      const outbound = itineraries[0]?.segments || [];
      const returnFlight = itineraries[1]?.segments || [];
      
      // 가격 정보 안전하게 추출
      const price = offer.price || {};
      
      // 가격 정보 상세 로깅 추가
      console.log(`[가격 상세] 항공편 ${offer.id}:`);
      console.log('  - 전체 price 객체:', JSON.stringify(price, null, 2));
      console.log('  - base (기본 요금):', price.base);
      console.log('  - total (총액):', price.total);
      console.log('  - grandTotal (최종 총액):', price.grandTotal);
      console.log('  - currency (통화):', price.currency);
      console.log('  - breakdown (세부 내역):', JSON.stringify(price.breakdown, null, 2));
      console.log('  - fees (수수료):', JSON.stringify(price.fees, null, 2));
      console.log('  - additionalServices (추가 서비스):', JSON.stringify(price.additionalServices, null, 2));
      console.log('  - price 객체의 모든 키:', Object.keys(price));
      
      const totalPrice = price.total || price.grandTotal || '0';
      const currency = price.currency || 'KRW';
      
      console.log(`[가격 추출 결과] 항공편 ${offer.id}:`);
      console.log('  - 최종 사용 가격:', totalPrice);
      console.log('  - 통화:', currency);

      // Amadeus에서 제공하는 예매 링크 확인 (있는 경우)
      const amadeusBookingLink = offer.bookingLink || offer.source || null;

      // bookingLinks 객체 생성
      const bookingLinksObj = {
        googleFlights: bookingLinks?.googleFlights || null,
        skyscanner: bookingLinks?.skyscanner || null,
        amadeus: amadeusBookingLink
      };

      console.log(`[formatFlightOffer] 생성된 bookingLinksObj:`, JSON.stringify(bookingLinksObj, null, 2));

      const formattedOffer = {
        id: offer.id || `flight-${Date.now()}-${Math.random()}`,
        source: source, // 검색 소스 정보 추가
        price: {
          base: price.base || null,
          total: totalPrice,
          currency: currency
        },
        numberOfBookableSeats: offer.numberOfBookableSeats || null,
        bookingLinks: bookingLinksObj,
        outbound: {
          duration: itineraries[0]?.duration || '',
          segments: outbound.map(segment => ({
            departure: {
              airport: segment.departure?.iataCode || '',
              time: segment.departure?.at || ''
            },
            arrival: {
              airport: segment.arrival?.iataCode || '',
              time: segment.arrival?.at || ''
            },
            carrierCode: segment.carrierCode || '',
            number: segment.number || ''
          }))
        },
        return: returnFlight.length > 0 ? {
          duration: itineraries[1]?.duration || '',
          segments: returnFlight.map(segment => ({
            departure: {
              airport: segment.departure?.iataCode || '',
              time: segment.departure?.at || ''
            },
            arrival: {
              airport: segment.arrival?.iataCode || '',
              time: segment.arrival?.at || ''
            },
            carrierCode: segment.carrierCode || '',
            number: segment.number || ''
          }))
        } : null
      };

      // 디버깅: 포맷된 오퍼 확인
      console.log(`[formatFlightOffer] 포맷된 항공편 ${formattedOffer.id} - bookingLinks 포함 여부:`, !!formattedOffer.bookingLinks);
      console.log(`[formatFlightOffer] 포맷된 항공편 ${formattedOffer.id} - bookingLinks 내용:`, JSON.stringify(formattedOffer.bookingLinks, null, 2));
      console.log(`[formatFlightOffer] 포맷된 항공편 전체 구조 확인:`, {
        id: formattedOffer.id,
        hasBookingLinks: !!formattedOffer.bookingLinks,
        bookingLinksKeys: formattedOffer.bookingLinks ? Object.keys(formattedOffer.bookingLinks) : []
      });
      
      return formattedOffer;
    } catch (error) {
      console.error('[formatFlightOffer] Error formatting flight offer:', error);
      console.error('[formatFlightOffer] Error stack:', error.stack);
      console.error('[formatFlightOffer] offer 데이터:', JSON.stringify(offer, null, 2));
      console.error('[formatFlightOffer] bookingLinks 데이터:', JSON.stringify(bookingLinks, null, 2));
      // 최소한의 정보라도 반환
      const fallbackBookingLinks = bookingLinks && typeof bookingLinks === 'object' ? bookingLinks : {};
      return {
        id: offer.id || 'unknown',
        source: source,
        price: {
          base: null,
          total: '0',
          currency: 'KRW'
        },
        bookingLinks: {
          googleFlights: fallbackBookingLinks?.googleFlights || null,
          skyscanner: fallbackBookingLinks?.skyscanner || null,
          amadeus: null
        },
        outbound: { duration: '', segments: [] },
        return: null
      };
    }
  }
}

export default new FlightService();
