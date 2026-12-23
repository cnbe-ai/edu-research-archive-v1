import { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  Calendar,
  Tag,
  X,
  ArrowUpRight,
  FolderOpen,
  Plus,
  Pencil,
  Trash2,
  Save,
  Database,
} from 'lucide-react';
import ResourceModal from './ResourceModal.jsx';

const ARCHIVE_CATEGORIES = [
  '수업 사례',
  '지도안',
  '논문 요약',
  '실습 자료',
  '가이드',
];

const EMPTY_FORM = {
  title: '',
  category: ARCHIVE_CATEGORIES[0],
  author: '',
  date: '',
  tagsText: '',
  url: '',
  urlLabel: '외부 자료 보기',
  summary: '',
  description: '',
  takeawaysText: '',
};

export default function ArchiveSection({
  resources,
  isAdmin,
  isFirebaseConfigured,
  onAddResource,
  onUpdateResource,
  onDeleteResource,
  onSeedResources,
  busy,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [sortBy, setSortBy] = useState('latest');
  const [selectedResource, setSelectedResource] = useState(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const allTags = useMemo(() => {
    const tagSet = new Set();
    resources.forEach((item) => (item.tags || []).forEach((t) => tagSet.add(t)));
    return ['전체', ...Array.from(tagSet)];
  }, [resources]);

  const filteredResources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = resources.filter((item) => {
      const tags = item.tags || [];
      const matchesTag = selectedTag === '전체' || tags.includes(selectedTag);
      const matchesQuery =
        !query ||
        (item.title || '').toLowerCase().includes(query) ||
        (item.summary || '').toLowerCase().includes(query) ||
        (item.author || '').toLowerCase().includes(query) ||
        (item.category || '').toLowerCase().includes(query) ||
        tags.some((t) => t.toLowerCase().includes(query));
      return matchesTag && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '', 'ko');
      }
      return (b.date || '').localeCompare(a.date || '');
    });
  }, [resources, searchQuery, selectedTag, sortBy]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      date: new Date().toISOString().slice(0, 10),
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditForm = (item) => {
    setSelectedResource(null);
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      category: item.category || ARCHIVE_CATEGORIES[0],
      author: item.author || '',
      date: item.date || new Date().toISOString().slice(0, 10),
      tagsText: (item.tags || []).join(', '),
      url: item.url || '',
      urlLabel: item.urlLabel || '외부 자료 보기',
      summary: item.summary || '',
      description: item.description || '',
      takeawaysText: (item.takeaways || []).join('\n'),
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
      setFormError('한줄 요약을 입력해주세요.');
      return;
    }

    const tags = form.tagsText
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean);

    const takeaways = form.takeawaysText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title: trimmedTitle,
      category: form.category,
      author: form.author.trim() || '관리자',
      date: form.date || new Date().toISOString().slice(0, 10),
      tags,
      url: form.url.trim(),
      urlLabel: form.urlLabel.trim() || '외부 자료 보기',
      summary: trimmedSummary,
      description: form.description.trim(),
      takeaways,
    };

    try {
      if (editingId) {
        await onUpdateResource(editingId, payload);
      } else {
        await onAddResource(payload);
      }
      closeForm();
    } catch (error) {
      setFormError(error.message || '저장 중 오류가 발생했습니다.');
    }
  };

  const handleDelete = async (item) => {
    if (!isAdmin) return;
    const ok = window.confirm(
      `"${item.title}" 자료를 삭제할까요?\n삭제한 자료는 되돌릴 수 없습니다.`
    );
    if (!ok) return;
    await onDeleteResource(item.id);
    if (selectedResource?.id === item.id) setSelectedResource(null);
    if (editingId === item.id) closeForm();
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-sky-600 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
              공개 자료실 · archives 컬렉션
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              수업과 연구에 바로 쓰는 교육 아카이브
            </h2>
            <p className="text-sm leading-relaxed text-indigo-100 sm:text-base">
              논문 요약, 수업 지도안, 실습 자료를 한곳에서 검색하고 태그로
              골라보세요. 카드를 누르면 상세 내용과 핵심 시사점을 볼 수
              있습니다.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <div className="rounded-xl bg-white/15 px-4 py-3 text-center backdrop-blur-xs">
              <p className="text-2xl font-bold">{resources.length}</p>
              <p className="text-xs text-indigo-100">전체 자료</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-3 text-center backdrop-blur-xs">
              <p className="text-2xl font-bold">{Math.max(0, allTags.length - 1)}</p>
              <p className="text-xs text-indigo-100">주제 태그</p>
            </div>
          </div>
        </div>
      </section>

      {/* Admin Controls */}
      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
          <p className="text-sm font-semibold text-indigo-900">
            관리자 권한이 확인되었습니다. 자료를 추가·수정·삭제할 수 있습니다.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {isFirebaseConfigured && resources.length === 0 && (
              <button
                type="button"
                onClick={onSeedResources}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60"
              >
                <Database className="h-4 w-4" />
                샘플 자료 올리기
              </button>
            )}
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              새 자료 등록
            </button>
          </div>
        </div>
      )}

      {/* Admin Create / Edit Form */}
      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? '연구 자료 수정하기' : '새 연구 자료 등록하기'}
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                제목 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="예: 생성형 AI를 활용한 과학 탐구 질문 설계 연구"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                분류
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {ARCHIVE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                작성일
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                작성자 / 연구진
              </label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                placeholder="예: 김민지 외 2명"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                태그 (쉼표로 구분)
              </label>
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                placeholder="예: 생성형AI, 영재교육, PBL"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                외부 파일 / 논문 URL
              </label>
              <input
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://... (구글 드라이브, 논문 링크 등)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                핵심 요약 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="목록 카드에 보일 핵심 내용을 1~2문장으로 적어주세요."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                상세 내용
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="상세 보기 창에 표시할 자세한 설명을 입력하세요."
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                핵심 시사점 (줄바꿈으로 구분)
              </label>
              <textarea
                rows={3}
                value={form.takeawaysText}
                onChange={(e) =>
                  setForm({ ...form, takeawaysText: e.target.value })
                }
                placeholder="한 줄에 하나씩 적어주세요."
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
              {editingId ? '수정 내용 저장' : '자료 저장'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Toolbar */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="제목, 요약, 작성자, 태그로 검색해보세요 (예: 생성형AI, PBL)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                aria-label="검색어 지우기"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="sort-select"
              className="text-xs font-medium text-slate-500"
            >
              정렬
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="latest">최신순</option>
              <option value="title">제목순</option>
            </select>
          </div>
        </div>

        {/* Tag Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <Tag className="h-3.5 w-3.5" />
            태그 필터:
          </span>
          {allTags.map((tag) => {
            const isActive = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {tag === '전체' ? '전체' : `#${tag}`}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Count */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-slate-600">
          검색 결과{' '}
          <span className="font-bold text-indigo-600">
            {filteredResources.length}건
          </span>
        </p>
        {(searchQuery || selectedTag !== '전체') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedTag('전체');
            }}
            className="text-xs font-semibold text-slate-500 underline underline-offset-2 hover:text-indigo-600"
          >
            필터 초기화
          </button>
        )}
      </div>

      {/* Resource Cards */}
      {filteredResources.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <FolderOpen className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">
            조건에 맞는 자료가 없습니다.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isAdmin && resources.length === 0
              ? '위쪽의 "새 자료 등록" 또는 "샘플 자료 올리기" 버튼을 눌러 시작해보세요.'
              : '다른 검색어를 입력하거나 태그 필터를 \'전체\'로 바꿔보세요.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredResources.map((item) => (
            <article
              key={item.id}
              onClick={() => setSelectedResource(item)}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    {item.category || '연구 자료'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="h-3 w-3" />
                    {item.date || '작성일 미지정'}
                  </span>
                </div>

                <h3 className="text-base font-bold leading-snug text-slate-900 transition group-hover:text-indigo-600">
                  {item.title}
                </h3>

                <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                      >
                        #{tag}
                      </span>
                    ))}
                    {item.tags.length > 3 && (
                      <span className="rounded-md bg-slate-50 px-1.5 py-0.5 text-xs text-slate-400">
                        +{item.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                    상세 보기
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            openEditForm(item);
                          }}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                          aria-label="자료 수정"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDelete(item);
                          }}
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-500 transition hover:border-rose-300 hover:bg-rose-50"
                          aria-label="자료 삭제"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <ExternalLink className="h-3 w-3" />
                        원문
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <ResourceModal
        resource={selectedResource}
        isAdmin={isAdmin}
        onClose={() => setSelectedResource(null)}
        onEdit={openEditForm}
        onDelete={handleDelete}
      />
    </div>
  );
}
