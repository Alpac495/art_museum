// Supabase Edge Function: 갤러리 챗봇
// Groq API 키는 Supabase Secrets(GROQ_API_KEY)에만 저장되고 브라우저로 내려가지 않는다.
// SUPABASE_URL, SUPABASE_ANON_KEY는 Edge Function 런타임이 자동으로 제공한다.

const MAX_INPUT_LENGTH = 1000;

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

async function fetchArtworks(): Promise<string> {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_ANON_KEY");
  const res = await fetch(
    `${url}/rest/v1/posts?select=title,artist_name,production_year,materials,dimensions,content&order=index_num.asc`,
    { headers: { apikey: key!, Authorization: `Bearer ${key}` } },
  );
  if (!res.ok) throw new Error(`posts 조회 실패: ${res.status}`);
  const posts: Post[] = await res.json();
  return posts
    .map((p) =>
      `- ${p.title} / ${p.artist_name} / ${p.production_year} / ${p.materials} / ${p.dimensions}\n  ${p.content}`
    )
    .join("\n");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const groqKey = Deno.env.get("GROQ_API_KEY");
  if (!groqKey) return json({ error: "GROQ_API_KEY 시크릿이 설정되지 않았습니다." }, 500);

  let input: unknown;
  try {
    ({ input } = await req.json());
  } catch {
    return json({ error: "잘못된 요청 형식입니다." }, 400);
  }
  if (typeof input !== "string" || !input.trim()) {
    return json({ error: "input이 비어 있습니다." }, 400);
  }
  if (input.length > MAX_INPUT_LENGTH) {
    return json({ error: `질문은 ${MAX_INPUT_LENGTH}자 이내로 입력해주세요.` }, 400);
  }

  try {
    const artworks = await fetchArtworks();
    const systemPrompt = `너는 이 갤러리의 안내원이다.
아래 작품 정보만 근거로 답하고, 갤러리와 관계없는 질문은 정중히 거절해라.
작품 정보에 없는 내용은 지어내지 말고 모른다고 답해라.
[작품 목록]
${artworks}`;

    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${groqKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: input },
        ],
      }),
    });
    if (!groqRes.ok) {
      console.error("Groq 오류", groqRes.status, await groqRes.text());
      return json({ error: "답변 생성에 실패했습니다." }, 502);
    }
    const data = await groqRes.json();
    return json({ reply: data.choices?.[0]?.message?.content ?? "" });
  } catch (e) {
    console.error(e);
    return json({ error: "서버 오류가 발생했습니다." }, 500);
  }
});
