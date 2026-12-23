import { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Save,
  X,
  Info,
  Lightbulb,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { IDEA_TYPES, IDEA_STATUSES } from '../data/sampleData.js';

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
  summary: '',
  body: '',
};

export default function IdeasSection({
  ideas,
  onAddIdea,
  onUpdateIdea,
  onDeleteIdea,
  onResetIdeas,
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
      title: idea.title,
      type: idea.type,
      status: idea.status,
      tagsText: (idea.tags || []).join(', '),
      summary: idea.summary,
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

  const handleSubmit = (event) => {
    event.preventDefault();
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

    const payload = {
      title: trimmedTitle,
      type: form.type,
      status: form.status,
      tags,
      summary: trimmedSummary,
      body: form.body.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    if (editingId) {
      onUpdateIdea(editingId, payload);
    } else {
      onAddIdea(payload);
    }
    closeForm();
  };

  const handleDelete = (idea) => {
    const ok = window.confirm(
      `"${idea.title}" 아이디어를 삭제할까요?\n삭제한 내용은 되돌릴 수 없습니다.`
    );
    if (ok) {
      onDeleteIdea(idea.id);
      if (editingId === idea.id) closeForm();
    }
  };

  return (
    <div className="space-y-6">
      {/* Stage 1 Local Storage Notice */}
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="text-xs leading-relaxed text-amber-900 sm:text-sm">
            <span className="font-bold">임시 미리보기 모드:</span> 작성한
            아이디어와 초고는 지금 사용하는 컴퓨터의 브라우저(localStorage)에만
            저장됩니다. 2단계에서 관리자 로그인과 클라우드 DB가 연결되면 다른
            기기에서도 함께 관리할 수 있습니다.
          </div>
        </div>
        <button
          type="button"
          onClick={onResetIdeas}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          샘플 복원
        </button>
      </div>

      {/* Header & Add Button */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            콘텐츠 아이디어 · 초고 관리
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            블로그 글, 카드뉴스, 수업 지도안 아이디어를 자유롭게 추가하고
            다듬어보세요.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          새 아이디어 작성
        </button>
      </div>

      {/* Create / Edit Form */}
      {isFormOpen && (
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

            <div className="sm:col-span-2">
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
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
            오른쪽 위 &apos;새 아이디어 작성&apos; 버튼을 눌러 첫 초고를
            적어보세요.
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
                        {idea.status}
                      </span>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        {idea.type}
                      </span>
                      <span className="text-xs text-slate-400">
                        수정일 {idea.updatedAt}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                      {idea.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-slate-600">
                      {idea.summary}
                    </p>

                    {idea.tags && idea.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {idea.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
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
