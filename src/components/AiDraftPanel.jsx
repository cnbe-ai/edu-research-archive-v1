import { useState } from 'react';
import {
  Sparkles,
  KeyRound,
  Eye,
  EyeOff,
  Trash2,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  BookOpen,
  Lightbulb,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { IDEA_TYPES } from '../data/sampleData.js';
import {
  GEMINI_MODEL,
  AI_TONES,
  loadGeminiApiKey,
  saveGeminiApiKey,
  clearGeminiApiKey,
  maskApiKey,
  generateDraftWithGemini,
} from '../utils/gemini.js';

export default function AiDraftPanel({
  resources = [],
  onSaveToIdeas,
  onSaveToArchives,
  busy,
}) {
  // API 키 상태 (브라우저 localStorage 전용 — 코드/DB/GitHub 저장 금지)
  const [savedKey, setSavedKey] = useState(() => loadGeminiApiKey());
  const [keyInput, setKeyInput] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [showSavedKey, setShowSavedKey] = useState(false);
  const [isKeyBoxOpen, setIsKeyBoxOpen] = useState(() => !loadGeminiApiKey());
  const [keyNotice, setKeyNotice] = useState('');

  // 생성 입력 상태
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState(IDEA_TYPES[0]);
  const [tone, setTone] = useState(AI_TONES[0]);
  const [selectedRefIds, setSelectedRefIds] = useState([]);
  const [extraNotes, setExtraNotes] = useState('');

  // 생성 결과 & 피드백 상태
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [draft, setDraft] = useState(null);

  const handleSaveKey = (event) => {
    event.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setKeyNotice('저장할 Gemini API 키를 입력해 주세요.');
      return;
    }
    const ok = saveGeminiApiKey(trimmed);
    if (!ok) {
      setKeyNotice(
        '브라우저 저장소(localStorage)에 키를 저장하지 못했습니다. 시크릿 모드나 저장소 제한 설정을 확인해 주세요.'
      );
      return;
    }
    setSavedKey(trimmed);
    setKeyInput('');
    setShowKeyInput(false);
    setKeyNotice('API 키가 현재 브라우저에만 안전하게 저장되었습니다.');
  };

  const handleDeleteKey = () => {
    const ok = window.confirm(
      '이 브라우저에 저장된 Gemini API 키를 삭제(초기화)할까요?'
    );
    if (!ok) return;
    clearGeminiApiKey();
    setSavedKey('');
    setKeyInput('');
    setShowSavedKey(false);
    setKeyNotice('저장된 API 키를 삭제했습니다.');
  };

  const toggleRefId = (id) => {
    setSelectedRefIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = async (event) => {
    event.preventDefault();
    setGenError('');
    setSaveMessage('');

    if (!savedKey) {
      setIsKeyBoxOpen(true);
      setGenError(
        '먼저 위 "Gemini API 키 설정"에 키를 입력하고 저장해 주세요.'
      );
      return;
    }

    const referenceResources = resources.filter((item) =>
      selectedRefIds.includes(item.id)
    );

    setGenerating(true);
    try {
      const result = await generateDraftWithGemini({
        apiKey: savedKey,
        topic,
        format,
        tone,
        referenceResources,
        extraNotes,
      });
      setDraft({
        title: result.title,
        summary: result.summary,
        tagsText: result.tags.join(', '),
        body: result.body,
        format,
      });
    } catch (error) {
      setGenError(error.message || 'AI 생성 중 오류가 발생했습니다.');
    } finally {
      setGenerating(false);
    }
  };

  const parseTags = (text) =>
    (text || '')
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean);

  const handleSaveDraftToIdeas = async () => {
    if (!draft) return;
    setGenError('');
    setSaveMessage('');
    const today = new Date().toISOString().slice(0, 10);
    try {
      await onSaveToIdeas({
        title: draft.title.trim() || '제목 없는 AI 아이디어',
        type: draft.format || format,
        status: '초고 작성 중',
        tags: parseTags(draft.tagsText),
        url: '',
        summary: draft.summary.trim() || draft.title.trim(),
        body: draft.body.trim(),
        date: today,
        updatedAt: today,
      });
      setSaveMessage(
        '생성한 초고를 Firestore ideas(콘텐츠 아이디어)에 저장했습니다!'
      );
    } catch (error) {
      setGenError(error.message || 'ideas 저장 중 오류가 발생했습니다.');
    }
  };

  const handleSaveDraftToArchives = async () => {
    if (!draft) return;
    setGenError('');
    setSaveMessage('');
    const today = new Date().toISOString().slice(0, 10);
    try {
      await onSaveToArchives({
        title: draft.title.trim() || '제목 없는 AI 연구 자료',
        category: draft.format || '수업 사례',
        author: '관리자 (AI 초안)',
        date: today,
        tags: parseTags(draft.tagsText),
        url: '',
        urlLabel: '외부 자료 보기',
        summary: draft.summary.trim() || draft.title.trim(),
        description: draft.body.trim(),
        takeaways: [],
      });
      setSaveMessage(
        '생성한 초고를 Firestore archives(교육-연구 자료)에 저장했습니다!'
      );
    } catch (error) {
      setGenError(error.message || 'archives 저장 중 오류가 발생했습니다.');
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/60 p-5 shadow-xs sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                AI 초고 · 아이디어 생성기 (관리자 전용)
              </h3>
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-700">
                {GEMINI_MODEL}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              API 키는 지금 사용하는 브라우저에만 저장되며 Firestore나 GitHub에는
              절대 올라가지 않습니다.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsKeyBoxOpen((prev) => !prev)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
        >
          <KeyRound className="h-3.5 w-3.5" />
          <span>{savedKey ? 'Gemini API 키 설정 (연결됨)' : 'Gemini API 키 설정'}</span>
          {isKeyBoxOpen ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* API Key Settings Box */}
      {isKeyBoxOpen && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <KeyRound className="h-4 w-4 text-indigo-600" />
              Gemini API 키 설정 (브라우저 localStorage 전용)
            </h4>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              Google AI Studio에서 키 발급받기
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {savedKey && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
              <div className="flex flex-wrap items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="font-semibold">저장된 키:</span>
                <code className="rounded bg-white/80 px-2 py-0.5 font-mono text-xs text-slate-800">
                  {showSavedKey ? savedKey : maskApiKey(savedKey)}
                </code>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowSavedKey((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  {showSavedKey ? (
                    <>
                      <EyeOff className="h-3 w-3" /> 숨기기
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" /> 보기
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteKey}
                  className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3 w-3" /> 삭제
                </button>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSaveKey}
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <input
                type={showKeyInput ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder={
                  savedKey
                    ? '새 API 키로 교체하려면 여기에 붙여넣으세요'
                    : 'AIza... 로 시작하는 Gemini API 키를 붙여넣으세요'
                }
                autoComplete="off"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-3 pr-9 font-mono text-xs text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="button"
                onClick={() => setShowKeyInput((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label={showKeyInput ? '입력 키 숨기기' : '입력 키 표시'}
              >
                {showKeyInput ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
            >
              <Save className="h-3.5 w-3.5" />
              브라우저에 저장
            </button>
          </form>

          {keyNotice && (
            <p className="text-xs font-medium text-indigo-700">{keyNotice}</p>
          )}
        </div>
      )}

      {/* Generator Form */}
      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="ai-topic"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              연구 주제 / 키워드 <span className="text-rose-500">*</span>
            </label>
            <input
              id="ai-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="예: 생성형 AI를 활용한 영재학생 과학 탐구 질문 훈련"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="ai-format"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              콘텐츠 형식
            </label>
            <select
              id="ai-format"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {IDEA_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ai-tone"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              톤 / 문체
            </label>
            <select
              id="ai-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {AI_TONES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Archive References */}
        {resources.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">
              참고할 기존 연구 자료 선택 (선택, 여러 개 가능)
            </p>
            <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2.5">
              {resources.map((item) => {
                const checked = selectedRefIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleRefId(item.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      checked
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {checked ? '✓ ' : '+ '}
                    {item.title.length > 26
                      ? `${item.title.slice(0, 26)}…`
                      : item.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="ai-extra"
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            추가 요청사항 (선택)
          </label>
          <input
            id="ai-extra"
            type="text"
            value={extraNotes}
            onChange={(e) => setExtraNotes(e.target.value)}
            placeholder="예: 초등 5~6학년 눈높이 예시 2개와 체크리스트를 넣어줘"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-500">
            참고 자료 {selectedRefIds.length}개 선택됨
          </p>
          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                AI가 초고를 작성하는 중...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                AI 초고 · 아이디어 생성
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Box */}
      {genError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-800 sm:text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{genError}</span>
        </div>
      )}

      {/* Save Success Message */}
      {saveMessage && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-800 sm:text-sm">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Editable Generated Draft Preview + One-click Firestore Save */}
      {draft && (
        <div className="space-y-4 rounded-xl border border-indigo-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h4 className="text-sm font-bold text-slate-900">
              생성 결과 검토 · 수정 (원하면 바로 고쳐서 저장하세요)
            </h4>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="text-xs font-semibold text-slate-400 hover:text-slate-700"
            >
              결과 닫기
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                제목
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                형식 / 분류
              </label>
              <select
                value={draft.format}
                onChange={(e) => setDraft({ ...draft, format: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {IDEA_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                태그 (쉼표 구분)
              </label>
              <input
                type="text"
                value={draft.tagsText}
                onChange={(e) =>
                  setDraft({ ...draft, tagsText: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                핵심 요약
              </label>
              <input
                type="text"
                value={draft.summary}
                onChange={(e) =>
                  setDraft({ ...draft, summary: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                초고 본문
              </label>
              <textarea
                rows={7}
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={handleSaveDraftToIdeas}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 sm:text-sm"
            >
              <Lightbulb className="h-4 w-4" />
              아이디어(ideas)에 저장
            </button>
            <button
              type="button"
              onClick={handleSaveDraftToArchives}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-600 hover:text-white disabled:opacity-60 sm:text-sm"
            >
              <BookOpen className="h-4 w-4" />
              연구 자료(archives)에 저장
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
