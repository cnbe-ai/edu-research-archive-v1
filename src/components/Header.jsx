import { BookOpen, Lightbulb, Lock, Eye } from 'lucide-react';

export default function Header({
  activeTab,
  onTabChange,
  archiveCount,
  ideaCount,
  onAdminClick,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Brand + Public Visitor Badge */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  교육-연구 아카이브
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <Eye className="h-3 w-3" />
                  공개 방문자 뷰
                </span>
              </div>
              <p className="text-xs text-slate-500">
                1단계 미리보기 · 샘플 데이터 기반 UI
              </p>
            </div>
          </div>

          {/* Admin Login Placeholder Button */}
          <button
            type="button"
            onClick={onAdminClick}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 sm:text-sm"
          >
            <Lock className="h-4 w-4 text-slate-400" />
            <span>관리자 로그인 (2단계 연동 예정)</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 -mb-px" aria-label="주요 메뉴">
          <button
            type="button"
            onClick={() => onTabChange('archive')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'archive'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>교육-연구 자료</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'archive'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {archiveCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ideas')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'ideas'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            <Lightbulb className="h-4 w-4" />
            <span>콘텐츠 아이디어·초고</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'ideas'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {ideaCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
