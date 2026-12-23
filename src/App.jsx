import { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import Header from './components/Header.jsx';
import ArchiveSection from './components/ArchiveSection.jsx';
import IdeasSection from './components/IdeasSection.jsx';
import { SAMPLE_RESOURCES, SAMPLE_IDEAS } from './data/sampleData.js';

const STORAGE_KEY = 'edu_archive_stage1_ideas_v1';

function loadInitialIdeas() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return SAMPLE_IDEAS;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : SAMPLE_IDEAS;
  } catch {
    return SAMPLE_IDEAS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [ideas, setIdeas] = useState(loadInitialIdeas);
  const [showAdminNotice, setShowAdminNotice] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
    } catch {
      // 브라우저 저장소 사용이 제한된 환경에서도 화면이 멈추지 않도록 무시합니다.
    }
  }, [ideas]);

  const handleAddIdea = (payload) => {
    const newIdea = {
      id: `idea-${Date.now()}`,
      ...payload,
    };
    setIdeas((prev) => [newIdea, ...prev]);
  };

  const handleUpdateIdea = (id, payload) => {
    setIdeas((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...payload } : item))
    );
  };

  const handleDeleteIdea = (id) => {
    setIdeas((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetIdeas = () => {
    const ok = window.confirm(
      '현재 작성한 임시 아이디어를 초기 샘플 데이터 4개로 되돌릴까요?'
    );
    if (ok) {
      setIdeas(SAMPLE_IDEAS);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        archiveCount={SAMPLE_RESOURCES.length}
        ideaCount={ideas.length}
        onAdminClick={() => setShowAdminNotice(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'archive' ? (
          <ArchiveSection resources={SAMPLE_RESOURCES} />
        ) : (
          <IdeasSection
            ideas={ideas}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
            onResetIdeas={handleResetIdeas}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            교육-연구 아카이브 및 콘텐츠 아이디어 사이트 ·{' '}
            <span className="font-medium text-slate-700">1단계(샘플 UI)</span>
          </p>
          <p>Vite + React (JavaScript) + Tailwind CSS</p>
        </div>
      </footer>

      {/* Admin Login Placeholder Modal */}
      {showAdminNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setShowAdminNotice(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Lock className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowAdminNotice(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="안내 창 닫기"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              관리자 로그인은 2단계에서 연결됩니다
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              현재는 <strong>1단계(샘플 데이터 미리보기)</strong> 버전이라
              별도의 로그인 없이 모든 화면을 둘러볼 수 있습니다. 2단계에서
              Firebase 인증을 연결하면, 로그인한 관리자만 자료를 영구적으로
              등록·수정할 수 있게 됩니다.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowAdminNotice(false)}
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
