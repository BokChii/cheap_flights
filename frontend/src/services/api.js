const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * 항공편 검색 API 호출
 * @param {Object} params - 검색 파라미터
 * @param {string} params.source - 검색 소스 ('amadeus' 또는 'rapidapi', 기본값: 'amadeus')
 * @returns {Promise<Object>} 검색 결과
 */
export const searchFlights = async (params) => {
  const queryParams = new URLSearchParams();
  
  queryParams.append('origin', params.origin);
  queryParams.append('destination', params.destination);
  queryParams.append('departureDate', params.departureDate);
  
  if (params.returnDate) {
    queryParams.append('returnDate', params.returnDate);
  }
  
  queryParams.append('adults', params.adults || '1');
  
  if (params.children) {
    queryParams.append('children', params.children);
  }

  // 검색 소스 추가
  if (params.source) {
    queryParams.append('source', params.source);
  }

  const response = await fetch(`${API_BASE_URL}/flights/search?${queryParams.toString()}`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '항공편 검색에 실패했습니다.');
  }
  
  return response.json();
};
