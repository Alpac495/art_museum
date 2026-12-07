import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// 폰트 직접 호스팅 (외부 CDN 렌더링 차단 제거)
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '@fontsource/archivo/500.css'
import '@fontsource/archivo/600.css'
import '@fontsource/archivo/700.css'
import '@fontsource/archivo/800.css'
import '@fontsource/archivo/900.css'
import './index.css'
import App from './App.tsx'
import { BrowserRouter } from 'react-router-dom'
import './supabase/postrest.ts';


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
   </BrowserRouter>
  </StrictMode>,
)
