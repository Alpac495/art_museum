import { Header } from "./component/Header";
import { Footer } from "./component/Footer";
import { Artrouter } from './Artrouter';
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

function App() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';
  const isupload = location.pathname === '/upload';

  useEffect(() => {
    const header = document.querySelector(".main-header");
    if (header) {
      // 페이지가 바뀔 때마다 숨김 클래스를 모두 제거하여 초기화
      header.classList.remove("-translate-y-full", "opacity-0");
    }
  }, [location.pathname]); // 경로가 바뀔 때마다 실행

  return (
    // min-h-dvh와 overflow-x-hidden으로 레이아웃 안정성 확보
    <div className={`flex flex-col min-h-dvh w-full ${isLandingPage ? 'bg-black' : 'bg-[#4A0E0E]'}`}>
      {!isupload && <Header/>}
      {/* 메인 영역: 랜딩페이지일 때는 flex-1을 빼서 Swiper가 높이를 100% 점유하게 합니다. */}
      <main className="w-full relative flex-1 flex flex-col items-center justify-center p-4">
        <Artrouter />
      </main>

      {!isupload && <Footer />}
    </div>
  );
}

export default App;