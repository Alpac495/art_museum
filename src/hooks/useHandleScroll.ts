import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useHeaderScroll(containerRef: React.RefObject<HTMLElement|null>) {
  useLayoutEffect(() => {
    // containerRef 내부로 GSAP 작동 범위를 제한 (다른 페이지 방해 방지)
    if (!containerRef.current) return;

    let ctx = gsap.context(() => {
      const header = document.querySelector(".main-header");
      if (!header) return;

      ScrollTrigger.create({
        start: "top -50", // 50px 정도 내려가면 시작
        onUpdate: (self) => {
          // self.direction: 1은 아래로, -1은 위로 스크롤
          if (self.direction === 1) {
            gsap.to(header, { yPercent: -100, opacity: 0, duration: 0.1, ease: "power2.inOut" });
          } else {
            gsap.to(header, { yPercent: 0, opacity: 1, duration: 0.1, ease: "power2.out" });
          }
        },
      });
    }, containerRef); // Scope 설정

    return () => ctx.revert(); // 페이지 나갈 때 모든 ScrollTrigger 삭제
  }, [containerRef]);
}