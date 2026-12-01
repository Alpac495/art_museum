import { Header } from "./component/Header";
import { Footer } from "./component/Footer";
import { Artrouter } from './Artrouter';
import { useLocation } from "react-router-dom";
import { useEffect, useLayoutEffect } from "react";

function App() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';
  const isupload = location.pathname === '/upload';

  // 페이지(경로)가 바뀌면 이전 페이지의 스크롤 위치를 버리고 최상단에서 시작
  // (랜딩의 섹션 이동은 Landing에서 한 프레임 뒤에 처리하므로 이 초기화 뒤에 실행된다)
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    const header = document.querySelector(".main-header");
    if (header) {
      // 페이지가 바뀔 때마다 숨김 클래스를 모두 제거하여 초기화
      header.classList.remove("-translate-y-full", "opacity-0");
    }
  }, [location.pathname]); // 경로가 바뀔 때마다 실행

  return (
    // min-h-dvh와 overflow-x-hidden으로 레이아웃 안정성 확보
    <div className={`flex flex-col min-h-dvh w-full ${isLandingPage ? 'bg-ink' : 'bg-[#4A0E0E]'}`}>
      {!isupload && <Header/>}
      <main className={`w-full relative flex-1 flex flex-col items-center justify-center ${isLandingPage ? 'p-0' : 'p-4'}`}>
        <Artrouter />
      </main>
      {!isupload && <Footer />}
    </div>
  );
}

export default App;