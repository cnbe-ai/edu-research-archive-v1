export const GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const GEMINI_KEY_STORAGE = 'edu_archive_gemini_api_key_v1';

const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export const AI_TONES = [
  '친근한 안내형',
  '핵심 요약형',
  '학술·연구형',
  '학생 눈높이 설명형',
  '교사 연수형',
];

export function loadGeminiApiKey() {
  try {
    return window.localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveGeminiApiKey(key) {
  try {
    window.localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
    return true;
  } catch {
    return false;
  }
}

export function clearGeminiApiKey() {
  try {
    window.localStorage.removeItem(GEMINI_KEY_STORAGE);
    return true;
  } catch {
    return false;
  }
}

export function maskApiKey(key) {
  const trimmed = (key || '').trim();
  if (!trimmed) return '';
  if (trimmed.length <= 8) return '•'.repeat(trimmed.length);
  return `${trimmed.slice(0, 6)}${'•'.repeat(Math.min(14, trimmed.length - 10))}${trimmed.slice(-4)}`;
}

function mapGeminiError(status, apiMessage = '') {
  const lower = apiMessage.toLowerCase();

  if (status === 400 && (lower.includes('api key') || lower.includes('api_key'))) {
    return 'API 키 형식이 올바르지 않습니다. 앞뒤 공백 없이 Google AI Studio에서 복사한 키 전체를 다시 저장해 주세요.';
  }
  if (status === 401 || status === 403) {
    return 'API 키가 유효하지 않거나 사용 권한이 없습니다. Google AI Studio에서 새 키를 발급받아 다시 입력해 주세요.';
  }
  if (status === 404) {
    return `요청한 AI 모델(${GEMINI_MODEL})을 찾지 못했습니다. 키의 프로젝트 설정을 확인하거나 잠시 후 다시 시도해 주세요.`;
  }
  if (status === 429) {
    return '무료 사용량(할당량)을 잠시 초과했습니다. 1분 정도 기다린 뒤 다시 눌러주시거나, Google AI Studio에서 사용량을 확인해 주세요.';
  }
  if (status >= 500) {
    return 'Google Gemini 서버가 잠시 바쁩니다. 몇 초 뒤에 다시 시도해 주세요.';
  }
  if (status === 400) {
    return `요청 내용을 처리하지 못했습니다. 주제를 조금 더 간단하게 적거나 다시 시도해 주세요.${
      apiMessage ? ` (${apiMessage})` : ''
    }`;
  }
  return `AI 생성 중 알 수 없는 오류가 발생했습니다 (코드 ${status}).${
    apiMessage ? ` ${apiMessage}` : ''
  }`;
}

function parseGeneratedJson(rawText, fallbackTopic, fallbackFormat) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    const title = String(parsed.title || fallbackTopic).trim();
    const summary = String(parsed.summary || '').trim();
    const body = String(parsed.body || '').trim();
    const tags = Array.isArray(parsed.tags)
      ? parsed.tags.map((t) => String(t).trim().replace(/^#/, '')).filter(Boolean)
      : String(parsed.tags || '')
          .split(',')
          .map((t) => t.trim().replace(/^#/, ''))
          .filter(Boolean);

    return {
      title,
      summary: summary || `${fallbackTopic}에 관한 ${fallbackFormat} 초안입니다.`,
      tags: tags.slice(0, 6),
      body: body || rawText.trim(),
    };
  } catch {
    return {
      title: `${fallbackTopic} (${fallbackFormat})`,
      summary: cleaned.split('\n').find(Boolean)?.slice(0, 120) || `${fallbackTopic} 초안`,
      tags: ['AI초안', fallbackFormat.replace(/\s+/g, '')],
      body: rawText.trim(),
    };
  }
}

export async function generateDraftWithGemini({
  apiKey,
  topic,
  format,
  tone,
  referenceResources = [],
  extraNotes = '',
}) {
  const key = (apiKey || '').trim();
  if (!key) {
    throw new Error(
      '먼저 위 "Gemini API 키 설정"에서 본인의 Gemini API 키를 입력하고 저장해 주세요.'
    );
  }

  const trimmedTopic = (topic || '').trim();
  if (!trimmedTopic) {
    throw new Error('생성할 연구 주제나 키워드를 먼저 입력해 주세요.');
  }

  const refBlock =
    referenceResources.length > 0
      ? referenceResources
          .map(
            (item, idx) =>
              `${idx + 1}. 제목: ${item.title}\n   요약: ${item.summary}${
                item.tags?.length ? `\n   태그: ${item.tags.join(', ')}` : ''
              }`
          )
          .join('\n')
      : '없음 (주제만으로 새 초고를 작성하세요)';

  const prompt = `당신은 초·중등 영재교육원 교사와 수강생을 돕는 한국어 교육-연구 콘텐츠 기획자입니다.
아래 조건을 바탕으로 아카이브에 바로 저장할 수 있는 초고·아이디어를 작성하세요.

- 연구 주제: ${trimmedTopic}
- 콘텐츠 형식: ${format}
- 톤/문체: ${tone}
- 참고할 기존 아카이브 자료:
${refBlock}
- 추가 요청사항: ${extraNotes.trim() || '없음'}

반드시 아래 JSON 형식 하나로만 응답하세요 (마크다운 코드 블록 없이 순수 JSON):
{
  "title": "독자가 클릭하고 싶은 명확한 제목",
  "summary": "핵심 내용을 담은 1~2문장 요약",
  "tags": ["태그1", "태그2", "태그3"],
  "body": "형식에 맞는 구체적인 초고 본문 (소제목, 목록, 수업/활용 아이디어 포함, 줄바꿈은 \\n 사용)"
}`;

  let response;
  try {
    response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      }),
    });
  } catch {
    throw new Error(
      '네트워크 연결에 실패했습니다. 인터넷 연결 상태를 확인하거나, 학교/기관 방화벽에서 generativelanguage.googleapis.com 접속이 차단되어 있지 않은지 확인해 주세요.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // 응답 본문이 JSON이 아닌 경우에도 아래 상태 코드 안내를 사용합니다.
  }

  if (!response.ok) {
    const apiMessage = data?.error?.message || '';
    throw new Error(mapGeminiError(response.status, apiMessage));
  }

  const candidateText =
    data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || '')
      .join('\n') || '';

  if (!candidateText.trim()) {
    throw new Error(
      'AI가 빈 응답을 돌려주었습니다. 주제를 조금 더 구체적으로 적고 다시 시도해 주세요.'
    );
  }

  return parseGeneratedJson(candidateText, trimmedTopic, format);
}
