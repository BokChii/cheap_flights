import Amadeus from 'amadeus';
import dotenv from 'dotenv';

dotenv.config();

// 환경 확인 로그 추가
console.log('=== Amadeus 설정 확인 ===');
console.log('AMADEUS_API_URL:', process.env.AMADEUS_API_URL || 'test (기본값)');
console.log('사용할 환경:', process.env.AMADEUS_API_URL || 'test');
console.log('========================');

const amadeus = new Amadeus({
  clientId: process.env.AMADEUS_CLIENT_ID,
  clientSecret: process.env.AMADEUS_CLIENT_SECRET,
  hostname: process.env.AMADEUS_API_URL || 'test'
});

export default amadeus;
