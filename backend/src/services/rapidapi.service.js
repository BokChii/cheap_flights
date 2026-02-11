import dotenv from 'dotenv';

dotenv.config();

class RapidAPIService {
  constructor() {
    this.apiKey = process.env.RAPIDAPI_KEY;
    this.apiHost = process.env.RAPIDAPI_HOST || 'flights-craper-sky.p.rapidapi.com';
    this.baseUrl = `https://${this.apiHost}`;
  }

  /**
   * 항공편 검색
   * @param {Object} params - 검색 파라미터
   * @param {string} params.originLocationCode - 출발지 IATA 코드
   * @param {string} params.destinationLocationCode - 도착지 IATA 코드
   * @param {string} params.departureDate - 출발 날짜 (YYYY-MM-DD)
   * @param {string} params.returnDate - 귀국 날짜 (YYYY-MM-DD, 선택사항)
   * @param {number} params.adults - 성인 수
   * @param {number} params.children - 어린이 수 (선택사항)
   * @returns {Promise<Array>} 항공편 오퍼 목록 (Amadeus 형식으로 변환)
   */
  async searchFlightOffers(params) {
    try {
      const {
        originLocationCode,
        destinationLocationCode,
        departureDate,
        returnDate,
        adults = 1,
        children = 0
      } = params;

      if (!this.apiKey) {
        throw new Error('RapidAPI 키가 설정되지 않았습니다. RAPIDAPI_KEY 환경 변수를 확인하세요.');
      }

      // RapidAPI 엔드포인트 (실제 엔드포인트는 RapidAPI 대시보드에서 확인 필요)
      // 일반적인 패턴: /search 또는 /flights/search
      const endpoint = '/search'; // 실제 엔드포인트로 수정 필요
      
      // 요청 파라미터 구성 (RapidAPI 문서에 따라 조정 필요)
      const requestParams = {
        origin: originLocationCode,
        destination: destinationLocationCode,
        departureDate: departureDate,
        adults: adults
      };

      if (returnDate) {
        requestParams.returnDate = returnDate;
      }

      if (children > 0) {
        requestParams.children = children;
      }

      console.log('RapidAPI 호출:', {
        url: `${this.baseUrl}${endpoint}`,
        params: requestParams
      });

      // RapidAPI 호출
      const response = await fetch(`${this.baseUrl}${endpoint}?${new URLSearchParams(requestParams)}`, {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': this.apiKey,
          'X-RapidAPI-Host': this.apiHost
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('RapidAPI 응답 오류:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText
        });
        throw new Error(`RapidAPI 호출 실패: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('RapidAPI 응답 받음:', {
        hasData: !!data,
        dataType: Array.isArray(data) ? 'array' : typeof data,
        dataLength: Array.isArray(data) ? data.length : 'N/A'
      });

      // RapidAPI 응답을 Amadeus 형식으로 변환
      const formattedOffers = this.formatRapidAPIResponse(data, params);
      
      return formattedOffers;
    } catch (error) {
      console.error('RapidAPI Service Error:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack
      });
      
      throw new Error(`RapidAPI API 호출 실패: ${error.message}`);
    }
  }

  /**
   * RapidAPI 응답을 Amadeus 형식으로 변환
   * @param {Object|Array} rapidapiData - RapidAPI 응답 데이터
   * @param {Object} searchParams - 원본 검색 파라미터
   * @returns {Array} Amadeus 형식의 항공편 오퍼 배열
   */
  formatRapidAPIResponse(rapidapiData, searchParams) {
    try {
      // RapidAPI 응답 형식에 따라 다르게 처리
      // 일반적인 경우: data가 배열이거나, data.flights 같은 형태
      let flights = [];
      
      if (Array.isArray(rapidapiData)) {
        flights = rapidapiData;
      } else if (rapidapiData.data && Array.isArray(rapidapiData.data)) {
        flights = rapidapiData.data;
      } else if (rapidapiData.flights && Array.isArray(rapidapiData.flights)) {
        flights = rapidapiData.flights;
      } else if (rapidapiData.results && Array.isArray(rapidapiData.results)) {
        flights = rapidapiData.results;
      } else {
        console.warn('RapidAPI 응답 형식이 예상과 다릅니다:', Object.keys(rapidapiData));
        return [];
      }

      console.log(`RapidAPI 응답 변환: ${flights.length}개의 항공편 발견`);

      // 각 항공편을 Amadeus 형식으로 변환
      return flights.map((flight, index) => {
        return this.convertFlightToAmadeusFormat(flight, index, searchParams);
      });
    } catch (error) {
      console.error('RapidAPI 응답 변환 오류:', error);
      return [];
    }
  }

  /**
   * RapidAPI 항공편 데이터를 Amadeus 형식으로 변환
   * @param {Object} flight - RapidAPI 항공편 데이터
   * @param {number} index - 인덱스
   * @param {Object} searchParams - 검색 파라미터
   * @returns {Object} Amadeus 형식의 항공편 오퍼
   */
  convertFlightToAmadeusFormat(flight, index, searchParams) {
    // RapidAPI 응답 구조에 따라 필드 매핑
    // 실제 API 응답 형식을 확인 후 수정 필요
    
    // 일반적인 필드 매핑 (예시)
    const price = flight.price || flight.totalPrice || flight.cost || {};
    const priceValue = typeof price === 'number' ? price.toString() : (price.amount || price.value || '0');
    const currency = price.currency || flight.currency || 'KRW';

    // 세그먼트 정보 추출
    const segments = flight.segments || flight.legs || flight.flights || [];
    
    // 출발 세그먼트
    const outboundSegments = segments.filter(seg => 
      !seg.return || seg.type === 'outbound'
    ) || segments.slice(0, Math.ceil(segments.length / 2));

    // 귀국 세그먼트 (왕복인 경우)
    const returnSegments = searchParams.returnDate 
      ? segments.filter(seg => seg.return || seg.type === 'return') || segments.slice(Math.ceil(segments.length / 2))
      : [];

    // Amadeus 형식으로 변환
    return {
      id: flight.id || `rapidapi-${index}-${Date.now()}`,
      price: {
        currency: currency,
        total: priceValue,
        base: price.base || priceValue,
        grandTotal: priceValue
      },
      numberOfBookableSeats: flight.availableSeats || flight.seats || null,
      itineraries: [
        {
          duration: this.calculateDuration(outboundSegments),
          segments: outboundSegments.map(seg => ({
            departure: {
              iataCode: seg.origin || seg.from || seg.departureAirport || searchParams.originLocationCode,
              at: seg.departureTime || seg.departure || seg.departureDateTime
            },
            arrival: {
              iataCode: seg.destination || seg.to || seg.arrivalAirport || searchParams.destinationLocationCode,
              at: seg.arrivalTime || seg.arrival || seg.arrivalDateTime
            },
            carrierCode: seg.airline || seg.carrier || seg.airlineCode || '',
            number: seg.flightNumber || seg.number || ''
          }))
        },
        ...(returnSegments.length > 0 ? [{
          duration: this.calculateDuration(returnSegments),
          segments: returnSegments.map(seg => ({
            departure: {
              iataCode: seg.origin || seg.from || seg.departureAirport || searchParams.destinationLocationCode,
              at: seg.departureTime || seg.departure || seg.departureDateTime
            },
            arrival: {
              iataCode: seg.destination || seg.to || seg.arrivalAirport || searchParams.originLocationCode,
              at: seg.arrivalTime || seg.arrival || seg.arrivalDateTime
            },
            carrierCode: seg.airline || seg.carrier || seg.airlineCode || '',
            number: seg.flightNumber || seg.number || ''
          }))
        }] : [])
      ]
    };
  }

  /**
   * 세그먼트들의 총 소요 시간 계산
   * @param {Array} segments - 세그먼트 배열
   * @returns {string} ISO 8601 duration 형식 (예: PT2H30M)
   */
  calculateDuration(segments) {
    if (!segments || segments.length === 0) return 'PT0H0M';
    
    // 각 세그먼트의 duration을 합산
    let totalMinutes = 0;
    
    segments.forEach(seg => {
      if (seg.duration) {
        // ISO 8601 형식 (PT2H30M) 파싱
        const match = seg.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
        if (match) {
          const hours = parseInt(match[1] || 0, 10);
          const minutes = parseInt(match[2] || 0, 10);
          totalMinutes += hours * 60 + minutes;
        }
      } else if (seg.durationMinutes) {
        totalMinutes += seg.durationMinutes;
      }
    });

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `PT${hours}H${minutes}M`;
  }
}

export default new RapidAPIService();
