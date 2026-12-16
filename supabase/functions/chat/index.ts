// Supabase Edge Function: 갤러리 챗봇
// Groq API 키는 Supabase Secrets(GROQ_API_KEY)에만 저장되고 브라우저로 내려가지 않는다.
// SUPABASE_URL, SUPABASE_ANON_KEY는 Edge Function 런타임이 자동으로 제공한다.

const MAX_INPUT_LENGTH = 1000;
const MAX_HISTORY = 6; // Groq에 넘길 최근 대화 개수 (토큰 절약)
const MAX_DETAILS = 3; // 설명까지 붙일 작품 개수 (토큰 절약)

type ChatMessage = { role: "user" | "assistant"; content: string };

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

type Post = {
  title: string;
  artist_name: string;
  production_year: string;
  materials: string;
  dimensions: string;
  content: string;
};

async function fetchArtworks(): Promise<Post[]> {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_ANON_KEY");
  const res = await fetch(
    `${url}/rest/v1/posts?select=title,artist_name,production_year,materials,dimensions,content&order=index_num.asc`,
    { headers: { apikey: key!, Authorization: `Bearer ${key}` } },
  );
  if (!res.ok) throw new Error(`posts 조회 실패: ${res.status}`);
  return await res.json();
}

// 대소문자·띄어쓰기·문장부호 차이를 무시하고 비교하기 위한 변환
function normalize(text: string | null): string {
  return (text ?? "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

// 대화에서 언급된 작품을 찾는다. 이번 질문에 제목이나 작가가 있으면 그것을 쓰고,
// 없으면("그 작품 설명해줘") 이전 대화를 최신순으로 거슬러 찾는다. 이때 제목이 작가보다 우선이다.
function findMentioned(posts: Post[], messages: ChatMessage[]): Post[] {
  const search = (text: string, field: "title" | "artist_name") =>
    posts.filter((p) => {
      const name = normalize(p[field]);
      return name.length >= 2 && text.includes(name); // 한 글자 이름은 아무 문장에나 걸리므로 제외
    });
  const [question, ...previous] = messages.map((m) => normalize(m.content)).reverse();
  const attempts = [
    () => search(question, "title"),
    () => search(question, "artist_name"),
    ...previous.map((text) => () => search(text, "title")),
    ...previous.map((text) => () => search(text, "artist_name")),
  ];
  for (const attempt of attempts) {
    const found = attempt();
    if (found.length > 0) return found.slice(0, MAX_DETAILS);
  }
  return [];
}

// 요청 본문을 검증해 대화 배열로 만든다. 실패하면 에러 문구(string)를 반환.
// - messages 배열(새 형식) 또는 input 문자열(예전 형식) 모두 허용
// - role은 user/assistant만 허용 (system을 받으면 사용자가 지침을 덮어쓸 수 있음)
function parseMessages(body: { messages?: unknown; input?: unknown }): ChatMessage[] | string {
  const raw = Array.isArray(body.messages)
    ? body.messages
    : typeof body.input === "string"
    ? [{ role: "user", content: body.input }]
    : null;
  if (!raw || raw.length === 0) return "메시지가 비어 있습니다.";

  const recent = raw.slice(-MAX_HISTORY);
  const messages: ChatMessage[] = [];
  for (const m of recent) {
    if (
      typeof m !== "object" || m === null ||
      (m.role !== "user" && m.role !== "assistant") ||
      typeof m.content !== "string" || !m.content.trim()
    ) {
      return "잘못된 메시지 형식입니다.";
    }
    // 사용자 질문은 길이 제한, 모델 답변은 길 수 있으니 잘라서 넘긴다
    if (m.role === "user" && m.content.length > MAX_INPUT_LENGTH) {
      return `질문은 ${MAX_INPUT_LENGTH}자 이내로 입력해주세요.`;
    }
    messages.push({ role: m.role, content: m.content.slice(0, MAX_INPUT_LENGTH * 2) });
  }
  if (messages[messages.length - 1].role !== "user") return "마지막 메시지는 질문이어야 합니다.";
  return messages;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const groqKey = Deno.env.get("GROQ_API_KEY");
  if (!groqKey) return json({ error: "GROQ_API_KEY 시크릿이 설정되지 않았습니다." }, 500);

  let body: { messages?: unknown; input?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "잘못된 요청 형식입니다." }, 400);
  }

  const parsed = parseMessages(body);
  if (typeof parsed === "string") return json({ error: parsed }, 400);
  const messages = parsed;

  try {
    const posts = await fetchArtworks();
    const artworks = posts
      .map((p) => `- ${p.title} / ${p.artist_name} / ${p.production_year} / ${p.materials} / ${p.dimensions}`)
      .join("\n");
    // 목록은 항상, 긴 설명은 대화에 언급된 작품만 넣는다
    const mentioned = findMentioned(posts, messages);
    const details = mentioned.map((p) => `- ${p.title}: ${p.content}`).join("\n");
    const systemPrompt = `너는 이 갤러리의 안내원이다.
아래 작품 정보만 근거로 답하고, 갤러리와 관계없는 질문은 정중히 거절해라.
작품 정보에 없는 내용은 지어내지 말고 모른다고 답해라.
작품이나 작가를 추천해달라고 하면 되묻지 말고 작품 목록에서 골라 추천해라. 작가를 추천할 때는 그 작가의 작품을 함께 소개하고, 목록에 없는 경력이나 화풍은 말하지 마라.
작품 설명은 일부 작품만 제공된다. 특정 작품의 설명을 요청받았는데 아래에 없으면 어떤 작품인지 제목을 물어봐라.
[작품 목록]
${artworks}
[작품 설명]
${details || "(없음)"}`;

    // [측정] 요청 크기: 시스템 프롬프트 vs 대화 이력 중 어디가 큰지 확인용
    const historyChars = messages.reduce((sum, m) => sum + m.content.length, 0);
    console.log("[측정] 요청", JSON.stringify({
      systemChars: systemPrompt.length,
      artworkChars: artworks.length,
      detailCount: mentioned.length,
      detailChars: details.length,
      historyCount: messages.length,
      historyChars,
    }));

    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${groqKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
      }),
    });
    if (!groqRes.ok) {
      console.error("Groq 오류", groqRes.status, await groqRes.text());
      return json({ error: "답변 생성에 실패했습니다." }, 502);
    }
    const data = await groqRes.json();
    // [측정] 실제 토큰 사용량 (completion_tokens에는 gpt-oss의 내부 추론 토큰도 포함될 수 있음)
    console.log("[측정] usage", JSON.stringify(data.usage));
    return json({ reply: data.choices?.[0]?.message?.content ?? "" });
  } catch (e) {
    console.error(e);
    return json({ error: "서버 오류가 발생했습니다." }, 500);
  }
});
