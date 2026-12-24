import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { AlertTriangle, Settings2, X } from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
  isAdminUser,
  ADMIN_EMAIL,
} from './firebase.js';
import Header from './components/Header.jsx';
import ArchiveSection from './components/ArchiveSection.jsx';
import IdeasSection from './components/IdeasSection.jsx';
import { SAMPLE_RESOURCES, SAMPLE_IDEAS } from './data/sampleData.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [resources, setResources] = useState(
    isFirebaseConfigured ? [] : SAMPLE_RESOURCES
  );
  const [ideas, setIdeas] = useState(isFirebaseConfigured ? [] : SAMPLE_IDEAS);

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showSetupModal, setShowSetupModal] = useState(false);

  const isAdmin = isAdminUser(user);

  // Firebase Auth 상태 구독
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return undefined;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Firestore archives / ideas 실시간 구독
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return undefined;

    const archivesQuery = query(
      collection(db, 'archives'),
      orderBy('date', 'desc')
    );
    const unsubArchives = onSnapshot(
      archivesQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setResources(list);
      },
      (error) => {
        console.error('archives 로드 오류:', error);
        setErrorMsg(
          'Firestore "archives" 자료를 불러오지 못했습니다. 데이터베이스 생성과 공개 읽기 보안 규칙을 확인해주세요.'
        );
      }
    );

    const ideasQuery = query(
      collection(db, 'ideas'),
      orderBy('updatedAt', 'desc')
    );
    const unsubIdeas = onSnapshot(
      ideasQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setIdeas(list);
      },
      (error) => {
        console.error('ideas 로드 오류:', error);
        setErrorMsg(
          'Firestore "ideas" 아이디어를 불러오지 못했습니다. 데이터베이스 생성과 공개 읽기 보안 규칙을 확인해주세요.'
        );
      }
    );

    return () => {
      unsubArchives();
      unsubIdeas();
    };
  }, []);

  // Google 로그인
  const handleLogin = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setShowSetupModal(true);
      return;
    }
    setErrorMsg('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      if (error.code === 'auth/unauthorized-domain') {
        setErrorMsg(
          '현재 주소(도메인)가 Firebase 승인된 도메인에 등록되지 않았습니다. Firebase 콘솔 > Authentication > Settings > Authorized domains에 Vercel 주소를 추가해주세요.'
        );
      } else if (error.code !== 'auth/popup-closed-by-user') {
        setErrorMsg(`로그인 중 문제가 발생했습니다: ${error.message}`);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  // 로그아웃
  const handleLogout = async () => {
    if (!auth) return;
    setErrorMsg('');
    await signOut(auth);
  };

  // archives CRUD
  const handleAddResource = async (payload) => {
    if (!isAdmin || !db) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await addDoc(collection(db, 'archives'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      setErrorMsg(`자료 저장 실패: ${error.message}`);
      throw error;
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateResource = async (id, payload) => {
    if (!isAdmin || !db) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await updateDoc(doc(db, 'archives', id), payload);
    } catch (error) {
      setErrorMsg(`자료 수정 실패: ${error.message}`);
      throw error;
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteResource = async (id) => {
    if (!isAdmin || !db) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'archives', id));
    } catch (error) {
      setErrorMsg(`자료 삭제 실패: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedResources = async () => {
    if (!isAdmin || !db) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const batch = writeBatch(db);
      SAMPLE_RESOURCES.forEach(({ id: _unused, ...rest }) => {
        const ref = doc(collection(db, 'archives'));
        batch.set(ref, { ...rest, createdAt: serverTimestamp() });
      });
      await batch.commit();
    } catch (error) {
      setErrorMsg(`샘플 자료 업로드 실패: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  // ideas CRUD
  const handleAddIdea = async (payload) => {
    if (!isAdmin || !db) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await addDoc(collection(db, 'ideas'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      setErrorMsg(`아이디어 저장 실패: ${error.message}`);
      throw error;
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateIdea = async (id, payload) => {
    if (!isAdmin || !db) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await updateDoc(doc(db, 'ideas', id), payload);
    } catch (error) {
      setErrorMsg(`아이디어 수정 실패: ${error.message}`);
      throw error;
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteIdea = async (id) => {
    if (!isAdmin || !db) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'ideas', id));
    } catch (error) {
      setErrorMsg(`아이디어 삭제 실패: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedIdeas = async () => {
    if (!isAdmin || !db) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const batch = writeBatch(db);
      SAMPLE_IDEAS.forEach(({ id: _unused, ...rest }) => {
        const ref = doc(collection(db, 'ideas'));
        batch.set(ref, {
          ...rest,
          date: rest.updatedAt,
          createdAt: serverTimestamp(),
        });
      });
      await batch.commit();
    } catch (error) {
      setErrorMsg(`샘플 아이디어 업로드 실패: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        archiveCount={resources.length}
        ideaCount={ideas.length}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLoginClick={handleLogin}
        onLogoutClick={handleLogout}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        {/* Firebase 설정 전 안내 배너 */}
        {!isFirebaseConfigured && (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Settings2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-xs leading-relaxed text-amber-900 sm:text-sm">
                <span className="font-bold">Firebase 연결 대기 중:</span> 아직{' '}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  src/firebase.js
                </code>
                에 실제 <code className="font-mono text-xs">firebaseConfig</code>와{' '}
                <code className="font-mono text-xs">ADMIN_EMAIL</code>이 입력되지
                않아 샘플 데이터를 읽기 전용으로 보여주고 있습니다.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSetupModal(true)}
              className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
            >
              연결 방법 보기
            </button>
          </div>
        )}

        {/* 비관리자 로그인 안내 */}
        {isFirebaseConfigured && user && !isAdmin && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="text-xs leading-relaxed text-amber-900 sm:text-sm">
              <strong>{user.email}</strong> 계정은 관리자 이메일(
              <code className="font-mono text-xs">{ADMIN_EMAIL}</code>)과
              다르기 때문에 <strong>읽기 전용</strong>으로 표시됩니다. 글
              작성·수정·삭제는 관리자 계정으로 다시 로그인해주세요.
            </div>
          </div>
        )}

        {/* 오류 메시지 */}
        {errorMsg && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 sm:text-sm">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              className="shrink-0 rounded p-0.5 text-rose-500 hover:bg-rose-100"
              aria-label="오류 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeTab === 'archive' ? (
          <ArchiveSection
            resources={resources}
            isAdmin={isAdmin}
            isFirebaseConfigured={isFirebaseConfigured}
            onAddResource={handleAddResource}
            onUpdateResource={handleUpdateResource}
            onDeleteResource={handleDeleteResource}
            onSeedResources={handleSeedResources}
            busy={busy}
          />
        ) : (
          <IdeasSection
            ideas={ideas}
            resources={resources}
            user={user}
            isAdmin={isAdmin}
            isFirebaseConfigured={isFirebaseConfigured}
            onAddIdea={handleAddIdea}
            onAddResource={handleAddResource}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
            onSeedIdeas={handleSeedIdeas}
            busy={busy}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            교육-연구 아카이브 및 콘텐츠 아이디어 사이트 ·{' '}
            <span className="font-medium text-slate-700">
              3단계 (Firebase + Gemini AI 연동)
            </span>
          </p>
          <p>Vite + React (JS) + Tailwind CSS + Auth + Firestore</p>
        </div>
      </footer>

      {/* Firebase 미설정 안내 모달 */}
      {showSetupModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setShowSetupModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Settings2 className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowSetupModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="안내 창 닫기"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              src/firebase.js 설정이 필요합니다
            </h3>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">
              <li>Firebase 콘솔에서 웹 앱을 등록하고 <strong>firebaseConfig</strong>를 복사합니다.</li>
              <li>프로젝트의 <strong>src/firebase.js</strong> 파일에 붙여넣습니다.</li>
              <li><strong>ADMIN_EMAIL</strong>을 본인 Google 이메일로 바꾼 뒤 다시 푸시하세요.</li>
            </ol>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSetupModal(false)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
