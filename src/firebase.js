import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * [1] 관리자 이메일 설정
 * 아래 이메일을 본인의 Google 계정 이메일로 바꿔주세요.
 * 이 이메일과 일치하는 계정으로 로그인한 경우에만 자료·아이디어의 추가/수정/삭제가 가능합니다.
 */
export const ADMIN_EMAIL = 'cnbe70@gmail.com';

/**
 * [2] Firebase 설정 값(firebaseConfig) 붙여넣기
 * Firebase 콘솔 > 프로젝트 설정 > 일반 > 내 앱(웹 앱)에서 복사한 값을
 * 아래 중괄호 안에 그대로 붙여넣어 주세요.
 * (.env 파일이나 Vercel 환경변수는 사용하지 않습니다.)
 */
const firebaseConfig = {
  apiKey: 'AIzaSyDsPzOxaEBZ0Vvt7yWdEkx5Guqdhn7mLNs',
  authDomain: 'gifted-c9567.firebaseapp.com',
  projectId: 'gifted-c9567',
  storageBucket: 'gifted-c9567.firebasestorage.app',
  messagingSenderId: '64580559426',
  appId: '1:64580559426:web:4917159fd5026e76d703db',
};

/**
 * firebaseConfig 값이 실제 프로젝트 값으로 교체되었는지 자동으로 확인합니다.
 * 아직 예시 값(YOUR_API_KEY 등)이면 앱이 에러로 멈추지 않고 샘플 데이터 미리보기로 동작합니다.
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.startsWith('YOUR_') &&
    !firebaseConfig.projectId.startsWith('YOUR_')
);

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export { auth, db, googleProvider };

/**
 * 로그인한 사용자가 관리자 이메일과 일치하는지 확인합니다.
 */
export function isAdminUser(user) {
  if (!user || !user.email) return false;
  if (!ADMIN_EMAIL || ADMIN_EMAIL === 'admin@example.com') return false;
  return user.email.toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
}
