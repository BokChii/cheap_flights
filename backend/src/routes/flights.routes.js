import express from 'express';
import flightService from '../services/flight.service.js';

const router = express.Router();

/**
 * GET /api/flights/search
 * 항공편 검색 엔드포인트
 * 
 * Query parameters:
 * - origin: 출발지 IATA 코드 (필수)
 * - destination: 도착지 IATA 코드 (필수)
 * - departureDate: 출발 날짜 YYYY-MM-DD (필수)
 * - returnDate: 귀국 날짜 YYYY-MM-DD (선택사항)
 * - adults: 성인 수 (기본값: 1)
 * - children: 어린이 수 (선택사항)
 * - source: 검색 소스 ('amadeus' 또는 'rapidapi', 기본값: 'amadeus')
 */
router.get('/search', async (req, res, next) => {
  try {
    const { origin, destination, departureDate, returnDate, adults, children, source } = req.query;

    const flights = await flightService.searchFlights({
      origin,
      destination,
      departureDate,
      returnDate,
      adults: adults || '1',
      children,
      source: source || 'amadeus' // 기본값: 'amadeus'
    });

    // 디버깅: 응답 데이터 확인
    if (flights.length > 0) {
      console.log('[API Route] 응답할 첫 번째 항공편의 bookingLinks:', flights[0].bookingLinks);
      console.log('[API Route] 응답할 첫 번째 항공편 전체 구조:', JSON.stringify({
        id: flights[0].id,
        price: flights[0].price,
        bookingLinks: flights[0].bookingLinks,
        hasBookingLinks: !!flights[0].bookingLinks
      }, null, 2));
    }

    // 응답 직전 최종 확인
    const responseData = {
      success: true,
      count: flights.length,
      data: flights
    };
    
    console.log('[API Route] 최종 응답 데이터 구조 확인:', {
      success: responseData.success,
      count: responseData.count,
      firstFlightHasBookingLinks: responseData.data[0]?.bookingLinks ? true : false,
      firstFlightBookingLinks: responseData.data[0]?.bookingLinks
    });

    res.json(responseData);
  } catch (error) {
    next(error);
  }
});

export default router;
