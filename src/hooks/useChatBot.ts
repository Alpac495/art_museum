import Groq from "groq-sdk";
import { postgrest } from "../supabase/postrest";


const groq = new Groq({ apiKey: import.meta.env.VITE_GROQ_API_KEY, dangerouslyAllowBrowser: true });

export async function main(input: string) {
  const chatCompletion = await useChatBot(input);
  // Print the completion returned by the LLM.
  return chatCompletion.choices[0]?.message?.content || "";
}

export async function useChatBot(input: string) {
  

const {data} = await postgrest
  .from('posts')
  .select('title, artist_name, production_year, materials, dimensions, content')
  .order('index_num', {ascending: true});

const artworks = (data ?? []).map(p =>
  `- ${p.title} / ${p.artist_name} / ${p.production_year} / ${p.materials} / ${p.dimensions}\n  ${p.content}`
).join("\n");

const systemPrompt = `너는 이 갤러리의 안내원이다.
  아래 작품 정보만 근거로 답하고, 갤러리와 관계없는 질문은 정중히 거절해라.
  작품 정보에 없는 내용은 지어내지 말고 모른다고 답해라.
  [작품 목록]
  ${artworks}`;


  return groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: input,
      },
    ],
    model: "openai/gpt-oss-20b",
  });
}
