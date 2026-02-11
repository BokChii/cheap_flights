import FlightCard from './FlightCard';
import './FlightList.css';

const FlightList = ({ flights, loading, error }) => {
  if (loading) {
    return (
      <div className="flight-list">
        <div className="loading">검색 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flight-list">
        <div className="error">{error}</div>
      </div>
    );
  }

  if (!flights || flights.length === 0) {
    return (
      <div className="flight-list">
        <div className="no-results">
          검색 결과가 없습니다. 다른 조건으로 검색해보세요.
        </div>
      </div>
    );
  }

  return (
    <div className="flight-list">
      <div className="results-header">
        <h2>검색 결과 ({flights.length}개)</h2>
        <p className="results-note">가격 순으로 정렬되어 있습니다 (최저가 우선)</p>
      </div>
      <div className="flights-container">
        {flights.map((flight) => (
          <FlightCard key={flight.id} flight={flight} />
        ))}
      </div>
    </div>
  );
};

export default FlightList;
