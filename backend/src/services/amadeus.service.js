import amadeus from '../config/amadeus.config.js';

class AmadeusService {
  /**
   * 항공편 검색
   * @param {Object} params - 검색 파라미터
   * @param {string} params.originLocationCode - 출발지 IATA 코드
   * @param {string} params.destinationLocationCode - 도착지 IATA 코드
   * @param {string} params.departureDate - 출발 날짜 (YYYY-MM-DD)
   * @param {string} params.returnDate - 귀국 날짜 (YYYY-MM-DD, 선택사항)
   * @param {number} params.adults - 성인 수
   * @param {number} params.children - 어린이 수 (선택사항)
   * @returns {Promise<Object>} Amadeus API 응답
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

      const searchParams = {
        originLocationCode,
        destinationLocationCode,
        departureDate,
        adults,
        currencyCode: 'KRW',
        max: 5  // 테스트용으로 최대 5개만 요청
      };

      if (returnDate) {
        searchParams.returnDate = returnDate;
      }

      if (children > 0) {
        searchParams.children = children;
      }

      console.log('Amadeus API 호출:', searchParams);
      const response = await amadeus.shopping.flightOffersSearch.get(searchParams);
      
      console.log('Amadeus API 응답 받음, 데이터 개수:', response.data?.length || 0);
      
      // 좌석 정보 디버깅
      if (response.data && response.data.length > 0) {
        response.data.forEach((offer, index) => {
          console.log(`항공편 ${index + 1} - ID: ${offer.id}, 좌석: ${offer.numberOfBookableSeats || 'N/A'}`);
        });
      }
      
      return response.data || [];
    } catch (error) {
      console.error('Amadeus API Error:', error);
      console.error('Error 전체 객체:', JSON.stringify(error, null, 2));
      console.error('Error details:', {
        message: error.message,
        description: error.description,
        code: error.code,
        response: error.response,
        statusCode: error.response?.statusCode,
        body: error.response?.body
      });
      
      // 에러 메시지 안전하게 추출
      let errorMessage = '알 수 없는 오류';
      
      if (error.description) {
        if (typeof error.description === 'string') {
          errorMessage = error.description;
        } else if (error.description.error_description) {
          errorMessage = error.description.error_description;
        } else if (error.description.error) {
          errorMessage = `${error.description.error}: ${error.description.error_description || error.description.title || ''}`;
        } else {
          errorMessage = JSON.stringify(error.description);
        }
      } else if (error.message) {
        errorMessage = typeof error.message === 'string' ? error.message : JSON.stringify(error.message);
      } else if (error.response?.body?.error_description) {
        errorMessage = error.response.body.error_description;
      }
      
      throw new Error(`Amadeus API 호출 실패: ${errorMessage}`);
    }
  }
}

export default new AmadeusService();
