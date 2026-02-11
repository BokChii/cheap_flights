/**
 * 에러 핸들링 미들웨어 (간소화 버전)
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  console.error('Error stack:', err.stack);

  // 검증 에러
  if (err.message && (err.message.includes('필수') || err.message.includes('형식'))) {
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }

  // Amadeus API 에러
  if (err.message && err.message.includes('Amadeus API')) {
    return res.status(502).json({
      success: false,
      error: err.message
    });
  }

  // 기본 에러
  res.status(500).json({
    success: false,
    error: err.message || '서버 내부 오류가 발생했습니다.'
  });
};

/**
 * 404 핸들러
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: '요청한 경로를 찾을 수 없습니다.'
  });
};
