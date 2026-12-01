import { useLayoutEffect, useRef } from 'react';

export function useHeaderScroll(containerRef: React.RefObject<HTMLElement | null>) {
  const ticking = useRef(false);

  useLayoutEffect(() => {
    const header = document.querySelector(".main-header") as HTMLElement;
    if (!header || !containerRef.current) return;

    header.style.transition = "transform 0.3s ease, opacity 0.3s ease";

    const handleScroll = () => {
      if (ticking.current) return;

      ticking.current = true;

      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;

        if (currentScrollY > 50) {
          header.style.transform = "translateY(-100%)";
          header.style.opacity = "0";
        } else {
          header.style.transform = "translateY(0)";
          header.style.opacity = "1";
        }

        ticking.current = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [containerRef]);
}