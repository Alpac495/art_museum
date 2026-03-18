import { useLayoutEffect, useRef } from 'react';

export function useHeaderScroll(containerRef: React.RefObject<HTMLElement | null>) {
  // 이전 스크롤 위치를 기억하기 위한 Ref
  const lastScrollY = useRef(0);

  useLayoutEffect(() => {
    const header = document.querySelector(".main-header") as HTMLElement;
    if (!header || !containerRef.current) return;

    // 초기 스타일 설정 (부드러운 이동을 위해)
    header.style.transition = "transform 0.3s ease, opacity 0.3s ease";

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // 50px 이상 내려갔을 때만 작동 시작
      if (currentScrollY > 50) {
        if (currentScrollY > lastScrollY.current) {
          // 아래로 스크롤: 헤더 숨김
          header.style.transform = "translateY(-100%)";
          header.style.opacity = "0";
        } //else {
        //   // 위로 스크롤: 헤더 나타남
        //   header.style.transform = "translateY(0)";
        //   header.style.opacity = "1";
        // }
      } else {
        // 최상단 근처일 때는 무조건 표시
        header.style.transform = "translateY(0)";
        header.style.opacity = "1";
      }

      lastScrollY.current = currentScrollY;
    };

    // 쓰로틀링(Throttling)을 적용하면 더 최적화가 가능하지만, 
    // 단순한 스타일 변경은 이벤트 리스너만으로도 충분히 가볍습니다.
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [containerRef]);
}