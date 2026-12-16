import type { Message } from "../types";

// 챗봇 요청은 Supabase Edge Function(chat)을 거친다. Groq 키는 서버에만 있다.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export async function main(messages: Message[]): Promise<string> {
  const res = await fetch(`${supabaseUrl}/functions/v1/chat`, {
    method: "POST",
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `챗봇 요청 실패 (${res.status})`);
  // 빈 답변이 대화 이력에 남으면 서버가 다음 요청을 거부하므로 에러로 처리한다
  if (!data.reply?.trim()) throw new Error("답변을 받지 못했습니다. 다시 시도해주세요.");
  return data.reply;
}
