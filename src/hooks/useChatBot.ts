// 챗봇 요청은 Supabase Edge Function(chat)을 거친다. Groq 키는 서버에만 있다.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export async function main(input: string): Promise<string> {
  const res = await fetch(`${supabaseUrl}/functions/v1/chat`, {
    method: "POST",
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ input }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `챗봇 요청 실패 (${res.status})`);
  return data.reply ?? "";
}
