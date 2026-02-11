import { useState } from 'react';
import './SearchForm.css';

const SearchForm = ({ onSearch, loading }) => {
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    adults: '1',
    children: '0',
    tripType: 'oneway',
    source: 'amadeus' // 검색 소스: 'amadeus' 또는 'rapidapi'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const searchParams = {
      origin: formData.origin,
      destination: formData.destination,
      departureDate: formData.departureDate,
      adults: formData.adults,
      children: formData.children === '0' ? undefined : formData.children,
      source: formData.source
    };

    if (formData.tripType === 'roundtrip' && formData.returnDate) {
      searchParams.returnDate = formData.returnDate;
    }

    onSearch(searchParams);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="form-group trip-type">
        <label>
          <input
            type="radio"
            name="tripType"
            value="oneway"
            checked={formData.tripType === 'oneway'}
            onChange={handleChange}
          />
          편도
        </label>
        <label>
          <input
            type="radio"
            name="tripType"
            value="roundtrip"
            checked={formData.tripType === 'roundtrip'}
            onChange={handleChange}
          />
          왕복
        </label>
      </div>

      <div className="form-group source-toggle">
        <label className="source-toggle-label">검색 소스</label>
        <div className="source-toggle-buttons">
          <button
            type="button"
            className={`source-toggle-btn ${formData.source === 'amadeus' ? 'active' : ''}`}
            onClick={() => setFormData(prev => ({ ...prev, source: 'amadeus' }))}
          >
            Amadeus
          </button>
          <button
            type="button"
            className={`source-toggle-btn ${formData.source === 'rapidapi' ? 'active' : ''}`}
            onClick={() => setFormData(prev => ({ ...prev, source: 'rapidapi' }))}
          >
            Flights Craper Sky
          </button>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="origin">출발지 (IATA 코드)</label>
          <input
            type="text"
            id="origin"
            name="origin"
            value={formData.origin}
            onChange={handleChange}
            placeholder="예: ICN"
            required
            maxLength="3"
            style={{ textTransform: 'uppercase' }}
          />
        </div>

        <div className="form-group">
          <label htmlFor="destination">도착지 (IATA 코드)</label>
          <input
            type="text"
            id="destination"
            name="destination"
            value={formData.destination}
            onChange={handleChange}
            placeholder="예: NRT"
            required
            maxLength="3"
            style={{ textTransform: 'uppercase' }}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="departureDate">출발 날짜</label>
          <input
            type="date"
            id="departureDate"
            name="departureDate"
            value={formData.departureDate}
            onChange={handleChange}
            min={today}
            required
          />
        </div>

        {formData.tripType === 'roundtrip' && (
          <div className="form-group">
            <label htmlFor="returnDate">귀국 날짜</label>
            <input
              type="date"
              id="returnDate"
              name="returnDate"
              value={formData.returnDate}
              onChange={handleChange}
              min={formData.departureDate || today}
            />
          </div>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="adults">성인</label>
          <select
            id="adults"
            name="adults"
            value={formData.adults}
            onChange={handleChange}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <option key={num} value={num}>{num}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="children">어린이</label>
          <select
            id="children"
            name="children"
            value={formData.children}
            onChange={handleChange}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <option key={num} value={num}>{num}</option>
            ))}
          </select>
        </div>
      </div>

      <button type="submit" className="search-button" disabled={loading}>
        {loading ? '검색 중...' : '항공편 검색'}
      </button>
    </form>
  );
};

export default SearchForm;
