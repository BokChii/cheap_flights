import { useState } from 'react';
import SearchForm from './components/SearchForm';
import FlightList from './components/FlightList';
import { searchFlights } from './services/api';
import './App.css';

function App() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (searchParams) => {
    setLoading(true);
    setError(null);
    setFlights([]);

    try {
      const response = await searchFlights(searchParams);
      console.log('App - API 응답:', response);
      if (response.success) {
        console.log('App - 받은 항공편 데이터:', response.data);
        if (response.data && response.data.length > 0) {
          console.log('App - 첫 번째 항공편의 bookingLinks:', response.data[0].bookingLinks);
        }
        setFlights(response.data || []);
      } else {
        setError(response.error || '검색에 실패했습니다.');
      }
    } catch (err) {
      setError(err.message || '항공편 검색 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>최저가 항공편 검색</h1>
        <p>Amadeus API를 활용한 실시간 항공편 검색 서비스</p>
      </header>
      
      <main className="App-main">
        <SearchForm onSearch={handleSearch} loading={loading} />
        <FlightList flights={flights} loading={loading} error={error} />
      </main>
    </div>
  );
}

export default App;
