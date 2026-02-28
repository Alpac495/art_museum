import { Link } from "react-router-dom";

export const Header = () => {
  return (
    // 1. 'main-header' 클래스 추가 (GSAP 선택용)
    // 2. 'transition-all duration-500 ease-in-out' 추가 (부드러운 애니메이션)
    <header className="main-header fixed top-0 left-0 w-full z-50 transition-all duration-500 ease-in-out">
      <div className="container mx-auto px-8 h-18 flex items-center justify-between">
        
        {/* 로고 영역 */}
        <Link to="/" className="text-white text-2xl font-extralight tracking-[0.4em] hover:opacity-70 transition-opacity">
          MUSEUM
        </Link>

        {/* 내비게이션 */}
        <nav className="hidden md:flex items-center space-x-16">
          <Link to="/gallery" className="text-white/80 text-shadow-lg text-sm tracking-widest hover:text-white transition-colors">
            GALLERY
          </Link>
          <Link to="/map" className="text-white/80 text-shadow-sm text-sm tracking-widest hover:text-white transition-colors">
            ABOUT
          </Link>
        </nav>

        {/* 오른쪽 보조 메뉴 */}
        <div className="flex items-center space-x-6">
          <button className="text-white/60 text-shadow-sm text-xs tracking-tighter hover:text-white transition-colors">
            EN / KR
          </button>
          <Link 
            to="/tickets" 
            className="px-6 py-2 border border-white/30 text-white text-xs text-shadow-sm tracking-[0.2em] hover:bg-white hover:text-black transition-all duration-500"
          >
            TICKETS
          </Link>
        </div>
      </div>
    </header>
  );
};