# 최저가 항공편 검색 서비스

Amadeus API를 활용한 실시간 항공편 검색 웹 애플리케이션입니다.

## 기능

- 실시간 항공편 검색
- 최저가 항공편 자동 정렬
- 편도/왕복 검색 지원
- 항공편 상세 정보 표시 (가격, 시간, 경유 정보)

## 기술 스택

### 백엔드
- Node.js
- Express
- Amadeus SDK

### 프론트엔드
- React
- Vite

## 시작하기

### 사전 요구사항

- Node.js (v18 이상)
- Amadeus API 계정 및 API 키 ([Amadeus 개발자 포털](https://developers.amadeus.com/)에서 발급)

### 설치 및 실행

1. **저장소 클론**
```bash
git clone <repository-url>
cd cheap_ticket
```

2. **백엔드 설정**

```bash
cd backend
npm install
```

`.env` 파일 생성:
```bash
cp .env.example .env
```

`.env` 파일에 Amadeus API 정보 입력:
```
AMADEUS_CLIENT_ID=your_client_id_here
AMADEUS_CLIENT_SECRET=your_client_secret_here
AMADEUS_API_URL=test
PORT=3000
```

백엔드 서버 실행:
```bash
npm start
# 또는 개발 모드
npm run dev
```

3. **프론트엔드 설정**

새 터미널에서:
```bash
cd frontend
npm install
npm run dev
```

4. **브라우저에서 접속**

- 프론트엔드: http://localhost:5173
- 백엔드 API: http://localhost:3000

## API 엔드포인트

### 항공편 검색

```
GET /api/flights/search
```

**Query Parameters:**
- `origin` (필수): 출발지 IATA 코드 (예: ICN)
- `destination` (필수): 도착지 IATA 코드 (예: NRT)
- `departureDate` (필수): 출발 날짜 (YYYY-MM-DD)
- `returnDate` (선택): 귀국 날짜 (YYYY-MM-DD)
- `adults` (선택): 성인 수 (기본값: 1)
- `children` (선택): 어린이 수

**예시:**
```
GET /api/flights/search?origin=ICN&destination=NRT&departureDate=2024-12-25&adults=1
```

**응답:**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": "1",
      "price": {
        "total": "500000",
        "currency": "KRW",
        "base": "450000"
      },
      "outbound": {
        "duration": "PT2H30M",
        "segments": [...]
      }
    }
  ]
}
```

## 프로젝트 구조

```
cheap_ticket/
├── backend/
│   ├── src/
│   │   ├── config/          # Amadeus API 설정
│   │   ├── services/         # 비즈니스 로직
│   │   ├── routes/           # API 라우트
│   │   ├── middleware/       # 미들웨어
│   │   └── app.js            # Express 앱
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # React 컴포넌트
│   │   ├── services/         # API 호출
│   │   └── App.jsx
│   └── package.json
└── README.md
```

## 주요 기능 설명

### 검색 파라미터 검증
- 출발지/도착지 IATA 코드 검증
- 날짜 형식 및 유효성 검증
- 승객 수 제한 (1-9명)

### 가격 정렬
- 검색 결과를 가격 오름차순으로 자동 정렬
- 최저가 항공편이 맨 위에 표시

### 에러 핸들링
- API 호출 실패 시 사용자 친화적 에러 메시지
- 검증 실패 시 상세한 오류 정보 제공

## 향후 개선 사항

- [ ] 검색 결과 캐싱
- [ ] 날짜 범위 검색 (flexible dates)
- [ ] 항공편 상세 정보 모달
- [ ] 가격 알림 기능
- [ ] 검색 히스토리
- [ ] 사용자 인증 및 즐겨찾기

## 라이선스

ISC
