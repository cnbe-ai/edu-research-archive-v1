import { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  Calendar,
  Tag,
  X,
  ArrowUpRight,
  FolderOpen,
} from 'lucide-react';
import ResourceModal from './ResourceModal.jsx';

export default function ArchiveSection({ resources }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [sortBy, setSortBy] = useState('latest');
  const [selectedResource, setSelectedResource] = useState(null);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    resources.forEach((item) => item.tags.forEach((t) => tagSet.add(t)));
    return ['전체', ...Array.from(tagSet)];
  }, [resources]);

  const filteredResources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = resources.filter((item) => {
      const matchesTag =
        selectedTag === '전체' || item.tags.includes(selectedTag);
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.tags.some((t) => t.toLowerCase().includes(query));
      return matchesTag && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title, 'ko');
      }
      return b.date.localeCompare(a.date);
    });
  }, [resources, searchQuery, selectedTag, sortBy]);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-sky-600 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
              공개 자료실 · Stage 1 Sample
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
              <p className="text-2xl font-bold">{allTags.length - 1}</p>
              <p className="text-xs text-indigo-100">주제 태그</p>
            </div>
          </div>
        </div>
      </section>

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
            <label htmlFor="sort-select" className="text-xs font-medium text-slate-500">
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
            다른 검색어를 입력하거나 태그 필터를 &apos;전체&apos;로 바꿔보세요.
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
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="h-3 w-3" />
                    {item.date}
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

                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                    상세 보기
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <ExternalLink className="h-3 w-3" />
                    원문 링크
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <ResourceModal
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
      />
    </div>
  );
}
