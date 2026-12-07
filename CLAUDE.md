# art_museum
React 19 + Vite + Tailwind v4 + Supabase(postgrest-js) 갤러리 사이트. 챗봇은 Groq (Edge Function 경유).
패키지 매니저는 npm (pnpm/yarn 사용 금지).

## 구조
- 페이지: src/pages (Landingpage, Gallerypage, Mappage, Imgupload) / 라우팅: src/Artrouter.tsx
- 데이터: src/supabase/postrest.ts, 타입: src/types.ts (Post)
- 작품 상세: src/component/ArtworkModal.tsx
- 챗봇: src/component/ChatBotModal.tsx → src/hooks/useChatBot.ts → supabase/functions/chat (Edge Function, Deno, Groq 키는 Secrets에만)

## 규칙
- 클래스 병합은 cn() (src/lib/utils.ts)
- 카테고리는 DB 컬럼 없음 → src/lib/category.ts 임시 매핑
- 색상은 src/index.css 테마 토큰(ink, cream, wine, wine-bright) 우선, hex 하드코딩 지양
- 애니메이션은 GSAP (@gsap/react). framer-motion 없음
- 폰트는 npm self-hosting (src/main.tsx import). Archivo(font-display)는 500/600/700/800/900만 로드 → 다른 굵기가 필요하면 main.tsx에 import 추가
- 검증: npm run build && npm run lint

## 환경변수
- VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (.env.local)
- .env*, dist는 Claude 읽기 금지 → 값이 필요하면 사용자에게 요청

## Edge Function (supabase/functions/chat)
- Deno 코드. tsc·eslint 대상에서 제외됨
- Supabase CLI 없음 → 코드 수정 후 사용자가 대시보드에 직접 붙여넣어 배포
- slug는 반드시 `chat`, 시작 파일은 `index.ts` (대시보드 Name 변경으로는 slug가 안 바뀜)
- 시크릿: Edge Functions → Secrets → Custom secrets에 GROQ_API_KEY
