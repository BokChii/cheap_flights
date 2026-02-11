import './FlightCard.css';

const FlightCard = ({ flight }) => {
  // 디버깅: 받은 데이터 확인
  console.log('FlightCard - 받은 항공편 데이터:', {
    id: flight.id,
    price: flight.price,
    bookingLinks: flight.bookingLinks,
    numberOfBookableSeats: flight.numberOfBookableSeats
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (duration) => {
    if (!duration) return '';
    try {
      const match = duration.match(/PT(\d+H)?(\d+M)?/);
      if (!match) return duration;
      const hours = match[1] ? match[1].replace('H', '시간 ') : '';
      const minutes = match[2] ? match[2].replace('M', '분') : '';
      return hours + minutes || duration;
    } catch {
      return duration;
    }
  };

  const formatPrice = (price, currency) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: currency || 'KRW'
    }).format(parseFloat(price));
  };

  const getSourceLabel = (source) => {
    switch (source) {
      case 'rapidapi':
        return 'Flights Craper Sky';
      case 'amadeus':
      default:
        return 'Amadeus';
    }
  };

  return (
    <div className="flight-card">
      <div className="flight-header">
        {flight.source && (
          <div className="source-badge">
            {getSourceLabel(flight.source)}
          </div>
        )}
        <div className="price-section">
          <div className="flight-price">
            {formatPrice(flight.price.total, flight.price.currency)}
          </div>
          {flight.price.base && flight.price.base !== flight.price.total && (
            <div className="price-breakdown">
              <div className="price-item">
                <span className="price-label">기본 요금:</span>
                <span className="price-value">{formatPrice(flight.price.base, flight.price.currency)}</span>
              </div>
              <div className="price-item">
                <span className="price-label">총액:</span>
                <span className="price-value price-total">{formatPrice(flight.price.total, flight.price.currency)}</span>
              </div>
            </div>
          )}
          <div className="price-disclaimer">
            <small>※ 참고 가격입니다. 실제 가격은 예매 사이트에서 확인해주세요.</small>
          </div>
        </div>
        {flight.numberOfBookableSeats && (
          <div className="seats-info">
            {flight.numberOfBookableSeats}석 남음
          </div>
        )}
      </div>

      <div className="flight-details">
        <div className="flight-segment">
          <h4>출발</h4>
          {flight.outbound?.segments?.map((segment, idx) => (
            <div key={idx} className="segment-details">
              <div className="segment-route">
                <div className="airport-time">
                  <span className="airport-code">{segment.departure?.airport || ''}</span>
                  <span className="time">{segment.departure?.time ? formatDate(segment.departure.time) : ''}</span>
                </div>
                <div className="flight-info">
                  <span className="carrier">{segment.carrierCode || ''} {segment.number || ''}</span>
                  {segment.duration && (
                    <span className="duration">{formatDuration(segment.duration)}</span>
                  )}
                </div>
                <div className="airport-time">
                  <span className="airport-code">{segment.arrival?.airport || ''}</span>
                  <span className="time">{segment.arrival?.time ? formatDate(segment.arrival.time) : ''}</span>
                </div>
              </div>
              {idx < (flight.outbound?.segments?.length || 0) - 1 && (
                <div className="layover">경유</div>
              )}
            </div>
          ))}
          {flight.outbound?.duration && (
            <div className="total-duration">
              총 소요 시간: {formatDuration(flight.outbound.duration)}
            </div>
          )}
        </div>

        {flight.return && (
          <div className="flight-segment return-segment">
            <h4>귀국</h4>
            {flight.return?.segments?.map((segment, idx) => (
              <div key={idx} className="segment-details">
                <div className="segment-route">
                  <div className="airport-time">
                    <span className="airport-code">{segment.departure?.airport || ''}</span>
                    <span className="time">{segment.departure?.time ? formatDate(segment.departure.time) : ''}</span>
                  </div>
                  <div className="flight-info">
                    <span className="carrier">{segment.carrierCode || ''} {segment.number || ''}</span>
                    {segment.duration && (
                      <span className="duration">{formatDuration(segment.duration)}</span>
                    )}
                  </div>
                  <div className="airport-time">
                    <span className="airport-code">{segment.arrival?.airport || ''}</span>
                    <span className="time">{segment.arrival?.time ? formatDate(segment.arrival.time) : ''}</span>
                  </div>
                </div>
                {idx < (flight.return?.segments?.length || 0) - 1 && (
                  <div className="layover">경유</div>
                )}
              </div>
            ))}
            {flight.return?.duration && (
              <div className="total-duration">
                총 소요 시간: {formatDuration(flight.return.duration)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 예매 링크 버튼 - 항상 표시 */}
      <div className="booking-links">
        <div className="booking-header">
          <h4>실제 가격 확인 및 예매하기</h4>
          <p className="booking-subtitle">아래 버튼을 클릭하여 실제 가격을 확인하고 예매하세요</p>
        </div>
        <div className="booking-buttons">
          {flight.bookingLinks?.googleFlights ? (
            <a
              href={flight.bookingLinks.googleFlights}
              target="_blank"
              rel="noopener noreferrer"
              className="booking-button google-flights"
            >
              구글 플라이트에서 예매
            </a>
          ) : (
            <span className="booking-button booking-button-disabled" title="예매 링크 준비 중">
              구글 플라이트
            </span>
          )}
          {flight.bookingLinks?.skyscanner ? (
            <a
              href={flight.bookingLinks.skyscanner}
              target="_blank"
              rel="noopener noreferrer"
              className="booking-button skyscanner"
            >
              스카이스캐너에서 예매
            </a>
          ) : (
            <span className="booking-button booking-button-disabled" title="예매 링크 준비 중">
              스카이스캐너
            </span>
          )}
          {flight.bookingLinks?.amadeus && (
            <a
              href={flight.bookingLinks.amadeus}
              target="_blank"
              rel="noopener noreferrer"
              className="booking-button amadeus"
            >
              공식 사이트에서 예매
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default FlightCard;
