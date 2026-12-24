import { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Info,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Database,
} from 'lucide-react';
import { IDEA_TYPES, IDEA_STATUSES } from '../data/sampleData.js';
import AiDraftPanel from './AiDraftPanel.jsx';

const STATUS_STYLES = {
  아이디어: 'bg-slate-100 text-slate-700 border-slate-200',
  '초고 작성 중': 'bg-amber-50 text-amber-700 border-amber-200',
  '검토 대기': 'bg-sky-50 text-sky-700 border-sky-200',
  '발행 예정': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const EMPTY_FORM = {
  title: '',
  type: IDEA_TYPES[0],
  status: IDEA_STATUSES[0],
  tagsText: '',
  url: '',
  summary: '',
  body: '',
};

export default function IdeasSection({
  ideas,
  resources = [],
  user,
  isAdmin,
  isFirebaseConfigured,
  onAddIdea,
  onAddResource,
  onUpdateIdea,
  onDeleteIdea,
  onSeedIdeas,
  busy,
}) {
  const [statusFilter, setStatusFilter] = useState('전체');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const visibleIdeas =
    statusFilter === '전체'
      ? ideas
      : ideas.filter((item) => item.status === statusFilter);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditForm = (idea) => {
    setEditingId(idea.id);
    setForm({
      title: idea.title || '',
      type: idea.type || IDEA_TYPES[0],
      status: idea.status || IDEA_STATUSES[0],
      tagsText: (idea.tags || []).join(', '),
      url: idea.url || '',
      summary: idea.summary || '',
      body: idea.body || '',
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAdmin) return;

    const trimmedTitle = form.title.trim();
    const trimmedSummary = form.summary.trim();

    if (!trimmedTitle) {
      setFormError('제목을 입력해주세요.');
      return;
    }
    if (!trimmedSummary) {
      setFormError('간단한 요약(핵심 아이디어)을 입력해주세요.');
      return;
    }

    const tags = form.tagsText
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean);

    const today = new Date().toISOString().slice(0, 10);
    const payload = {
      title: trimmedTitle,
      type: form.type,
      status: form.status,
      tags,
      url: form.url.trim(),
      summary: trimmedSummary,
      body: form.body.trim(),
      updatedAt: today,
    };

    try {
      if (editingId) {
        await onUpdateIdea(editingId, payload);
      } else {
        await onAddIdea({ ...payload, date: today });
      }
      closeForm();
    } catch (error) {
      setFormError(error.message || '저장 중 오류가 발생했습니다.');
    }
  };

  const handleDelete = async (idea) => {
    if (!isAdmin) return;
    const ok = window.confirm(
      `"${idea.title}" 아이디어를 삭제할까요?\n삭제한 내용은 되돌릴 수 없습니다.`
    );
    if (!ok) return;
    await onDeleteIdea(idea.id);
    if (editingId === idea.id) closeForm();
  };

  return (
    <div className="space-y-6">
      {/* Read-only notice for visitors / non-admins */}
      {!isAdmin && (
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-500" />
          <div className="text-xs leading-relaxed text-slate-700 sm:text-sm">
            {user ? (
              <>
                현재 <strong>{user.email}</strong> 계정으로 로그인되어 있으나
                관리자 이메일과 일치하지 않아 <strong>읽기 전용 모드</strong>로
                표시됩니다. 글 작성·수정·삭제는 관리자 계정에서만 활성화됩니다.
              </>
            ) : (
              <>
                공개된 콘텐츠 아이디어는 누구나 열람할 수 있습니다. 새 아이디어
                작성·수정·삭제는 오른쪽 위{' '}
                <strong>Google 관리자 로그인</strong> 후 관리자 계정으로만
                가능합니다.
              </>
            )}
          </div>
        </div>
      )}

      {/* Admin-only Gemini AI Draft & API Key Panel */}
      {isAdmin && (
        <AiDraftPanel
          resources={resources}
          onSaveToIdeas={onAddIdea}
          onSaveToArchives={onAddResource}
          busy={busy}
        />
      )}

      {/* Header & Add Button */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            콘텐츠 아이디어 · 초고 관리
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {isFirebaseConfigured
              ? 'Firestore ideas 컬렉션과 실시간으로 연결되어 있습니다.'
              : '블로그 글, 카드뉴스, 수업 지도안 아이디어를 모아보는 공간입니다.'}
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            {isFirebaseConfigured && ideas.length === 0 && (
              <button
                type="button"
                onClick={onSeedIdeas}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-60"
              >
                <Database className="h-4 w-4" />
                샘플 아이디어 올리기
              </button>
            )}
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              새 아이디어 작성
            </button>
          </div>
        )}
      </div>

      {/* Create / Edit Form (Admin only) */}
      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? '아이디어 수정하기' : '새 아이디어 작성하기'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="작성 창 닫기"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="idea-title"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                제목 <span className="text-rose-500">*</span>
              </label>
              <input
                id="idea-title"
                type="text"
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="예: 영재학생을 위한 AI 질문 워크시트 만들기"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label
                htmlFor="idea-type"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                콘텐츠 유형
              </label>
              <select
                id="idea-type"
                value={form.type}
                onChange={(event) =>
                  setForm({ ...form, type: event.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {IDEA_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="idea-status"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                진행 상태
              </label>
              <select
                id="idea-status"
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {IDEA_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="idea-tags"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                태그 (쉼표로 구분)
              </label>
              <input
                id="idea-tags"
                type="text"
                value={form.tagsText}
                onChange={(event) =>
                  setForm({ ...form, tagsText: event.target.value })
                }
                placeholder="예: 생성형AI, 수업지도안, 카드뉴스"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label
                htmlFor="idea-url"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                참고 외부 링크 (선택)
              </label>
              <input
                id="idea-url"
                type="url"
                value={form.url}
                onChange={(event) =>
                  setForm({ ...form, url: event.target.value })
                }
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="idea-summary"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                핵심 요약 <span className="text-rose-500">*</span>
              </label>
              <input
                id="idea-summary"
                type="text"
                value={form.summary}
                onChange={(event) =>
                  setForm({ ...form, summary: event.target.value })
                }
                placeholder="어떤 내용을 담고 싶은지 한두 문장으로 적어보세요."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="idea-body"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                초고 내용 / 메모
              </label>
              <textarea
                id="idea-body"
                rows={5}
                value={form.body}
                onChange={(event) =>
                  setForm({ ...form, body: event.target.value })
                }
                placeholder="목차, 핵심 예시, 참고할 문장 등을 자유롭게 작성하세요."
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {editingId ? '수정 내용 저장' : '아이디어 저장'}
            </button>
          </div>
        </form>
      )}

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {['전체', ...IDEA_STATUSES].map((status) => {
          const count =
            status === '전체'
              ? ideas.length
              : ideas.filter((item) => item.status === status).length;
          const isActive = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {status} <span className="ml-1 opacity-75">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Ideas List */}
      {visibleIdeas.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Lightbulb className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">
            표시할 아이디어가 없습니다.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isAdmin
              ? '오른쪽 위 "새 아이디어 작성" 버튼을 눌러 첫 초고를 적어보세요.'
              : '등록된 콘텐츠 아이디어가 아직 없습니다.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleIdeas.map((idea) => {
            const isExpanded = expandedId === idea.id;
            const statusClass =
              STATUS_STYLES[idea.status] || STATUS_STYLES['아이디어'];

            return (
              <article
                key={idea.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass}`}
                      >
                        {idea.status || '아이디어'}
                      </span>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        {idea.type || '연구 노트'}
                      </span>
                      <span className="text-xs text-slate-400">
                        작성/수정일 {idea.updatedAt || idea.date || '-'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                      {idea.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-slate-600">
                      {idea.summary}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {(idea.tags || []).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                        >
                          #{tag}
                        </span>
                      ))}
                      {idea.url && (
                        <a
                          href={idea.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                          <ExternalLink className="h-3 w-3" />
                          참고 링크
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Actions (Admin only) */}
                  {isAdmin && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(idea)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(idea)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        삭제
                      </button>
                    </div>
                  )}
                </div>

                {/* Expandable Draft Preview */}
                {idea.body && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : idea.id)
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4" />
                          초고 본문 접기
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" />
                          초고 본문 펼쳐보기
                        </>
                      )}
                    </button>

                    {isExpanded && (
                      <pre className="mt-2.5 whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-700">
                        {idea.body}
                      </pre>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
