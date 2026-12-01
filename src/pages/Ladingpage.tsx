import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import { useHeaderScroll } from "../hooks/useHandleScroll";

gsap.registerPlugin(ScrollTrigger);

export default function Landing() {
  const containerRef = useRef<HTMLDivElement>(null);
  const horizontalSectionRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const horizontalTriggerRef = useRef<ScrollTrigger | null>(null);

  // pin된 섹션은 scrollIntoView가 위치를 잘못 계산하므로 스크롤 위치를 직접 구한다
  const scrollToId = (id: string) => {
    let top: number | undefined;

    if (id === "s1") {
      top = 0;
    } else if (id === "s2") {
      top = horizontalTriggerRef.current?.start;
    } else {
      const element = document.getElementById(id);
      if (element) top = element.getBoundingClientRect().top + window.scrollY;
    }

    if (top !== undefined) window.scrollTo({ top, behavior: "smooth" });
  };

  useHeaderScroll(containerRef);

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      // 1. Hero Section Stacking (고정)
      ScrollTrigger.create({
        trigger: ".hero-section",
        start: "top top",
        end: "bottom top",
        pin: true,
        pinSpacing: false,
      });
      // 2. Exhibition 가로 스크롤 애니메이션
      const pinSections = gsap.utils.toArray<HTMLElement>(".horizontal-item");
      
      const horizontalTween = gsap.to(pinSections, {
        xPercent: -100 * (pinSections.length - 1),
        ease: "none",
        scrollTrigger: {
          trigger: triggerRef.current,
          pin: true,
          scrub: 1,
          start: "top top",
          // 가로로 이동할 길이를 섹션 개수에 비례해 설정
          end: () => `+=${triggerRef.current?.offsetWidth}`,
          invalidateOnRefresh: true,
        },
      });
      horizontalTriggerRef.current = horizontalTween.scrollTrigger ?? null;
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="w-full bg-[#1A1A1A]">
      <nav className="fixed right-8 top-1/2 -translate-y-1/2 z-100 flex flex-col gap-4">
        {["s1", "s2", "s3"].map((id, idx) => (
          <button
            key={id}
            onClick={() => scrollToId(id)}
            className="w-3 h-3 rounded-full border border-white bg-transparent opacity-50 hover:opacity-100 hover:scale-125 transition-all"
            aria-label={`Go to section ${idx + 1}`}
          />
        ))}
      </nav>
      {/* 1. Hero Section (Stacking) */}
      <section id="s1" className="hero-section h-screen w-full flex items-center justify-center relative z-0">
        <div className="w-full h-full bg-black/40 absolute z-10" />
        <video  autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover">
          <source src="/videos/landing_video.mp4" type="video/mp4" />
        </video>
        <h1 className="relative z-20 text-white text-5xl font-bold">A R T M U S E U M</h1>
      </section>

      {/* 2. Exhibition Horizontal Scroll Section */}
      {/* 이 컨테이너가 Hero를 덮으며 올라옵니다 (z-10) */}
      <div ref={triggerRef}  className="horizontal-overflow-hidden relative z-10 overflow-hidden">
        <div ref={horizontalSectionRef} className="flex flex-nowrap w-[300vw] h-screen">
        <section id="s2" className="horizontal-item w-screen h-screen shrink-0 flex items-center justify-center bg-[#630D16] p-10 relative">
        {/* 내부 정렬을 위한 컨테이너: flex-col로 이미지와 텍스트를 순서대로 배치 */}
        <div className="flex flex-col items-center justify-center w-full max-w-6xl h-full gap-8">
          
          {/* 1. 중앙 이미지 박스 (상단 여백을 자동으로 확보하기 위해 relative 사용) */}
          <div className="statue-img relative z-10 flex justify-center items-center w-full h-[65vh]">
            <img 
              src="/images/중세 태피스트리.png" 
              alt="중세 태피스트리"
              className="max-w-full max-h-full object-contain shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-sm border border-white/5" 
            />
          </div>

          {/* 2. 하단 설명 텍스트 박스 */}
          <div className="statue-text text-center z-20 max-w-3xl">
            <h3 className="text-white text-4xl font-light tracking-tight leading-tight">
              과거의 실로 짠 <span className="italic">현대의 몽상</span>
            </h3>
            
            <div className="h-px w-24 bg-white/20 mx-auto my-6" /> {/* 구분선 */}
            
            <p className="text-stone-300 text-lg font-light leading-relaxed break-keep">
              중세의 거친 질감 속에 숨겨진 아름다움<br/>
              김돌 경의 세심한 손길 아래 부활한 거장의 과거
            </p>
          </div>

        </div>
      </section>
      <section className="horizontal-item w-screen h-screen shrink-0 flex items-center justify-center bg-[#4A0A10] px-10 md:px-20 relative">
        <div className="flex items-center justify-center w-full max-w-360 h-full">
          
          {/* 1. 왼쪽 텍스트 (25%) */}
          <div className="statue-text flex-1 text-right pr-12">
            <h3 className="text-white text-3xl font-light leading-snug">
              전통과 현대의<br />
              경계에 선 조각
            </h3>
            <div className="h-px w-16 bg-white/20 ml-auto my-8" />
            <p className="text-stone-400 text-lg font-light break-keep leading-relaxed">
              이 작품은 시대를 초월한 미학을<br />
              현대적인 감각으로 재해석합니다.
            </p>
          </div>

          {/* 2. 중앙 이미지 영역 (50%) - 조각상 크기 극대화 */}
          <div className="statue-img flex-2 flex justify-center items-center relative h-full">
            {/* 조각상을 가두는 프레임: 높이를 85vh로 키우고 너비도 확장 */}
            <div className="relative w-full h-[85vh] max-w-2xl bg-linear-to-b from-white/4 to-transparent rounded-t-[200px] border-x border-t border-white/10 flex items-end justify-center overflow-hidden pb-10">
              
              {/* 실제 조각상 이미지: 박스 안을 꽉 채우도록 크기 조절 */}
              <img 
                src="/images/조각상.png" 
                alt="조각상"
                className="w-auto h-[95%] object-cover drop-shadow-[0_45px_50px_rgba(0,0,0,0.7)] z-10 select-none" 
              />

              {/* 배경 광원: 조각상이 커진 만큼 광원도 더 넓게 배치 */}
              <div className="absolute w-[120%] h-[60%] bg-white/2 rounded-full blur-[120px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10" />
            </div>
          </div>

          {/* 3. 오른쪽 텍스트 (25%) */}
          <div className="statue-text flex-1 text-left pl-12">
            <h3 className="text-white text-3xl font-light leading-snug">
              마스터 하인리히의<br />
              일생을 건 대작
            </h3>
            <div className="h-px w-16 bg-white/20 mr-auto my-8" />
            <p className="text-stone-400 text-lg font-light break-keep leading-relaxed">
              작품의 질감과 곡선은<br />
              관람객에게 깊은 몰입감을 선사합니다.
            </p>
          </div>
         </div>
        </section>
        <section className="horizontal-item w-screen h-screen shrink-0 flex items-center justify-center bg-[#2D060A] p-10">
        {/* 내부 요소를 세로로 정렬하는 컨테이너 */}
        <div className="flex flex-col items-center justify-center w-full max-w-5xl gap-10">
          
          {/* 1. 중앙 정물화 이미지 영역 */}
          <div className="relative w-full max-w-3xl aspect-video overflow-hidden rounded-sm shadow-2xl border border-white/10">
            <img 
              src="/images/정물화.jpeg" 
              alt="정물화"
              className="w-full h-full object-cover" 
            />
          </div>
          {/* 2. 이미지 아래 텍스트 박스 */}
          <div className="text-center max-w-2xl">
            <span className="text-white/40 text-xs tracking-[0.3em] uppercase block mb-4">
              Still Life Masterpiece
            </span>
            <h3 className="text-white text-3xl font-light tracking-tight mb-4">
              시간이 멈춘 캔버스: 정물화의 고요
            </h3>
            <p className="text-stone-400 text-base leading-relaxed break-keep">
              사물들이 맺고 있는 침묵의 대화를 통해 일상의 아름다움을 재발견합니다. 
              이 작품은 빛과 그림자의 대비를 통해 존재의 본질을 꿰뚫습니다.
            </p>
          </div>

        </div>
      </section>
        </div>
      </div>

      {/* 3. Next Section */}
      <section id="s3" className="h-screen w-full bg-[#1A1A1A] flex items-center justify-center relative z-20">
        <Link to={"/gallery"}>
          <h1 className="text-white text-3xl cursor-pointer">TO MAIN MUSEUM</h1>
        </Link>
      </section>
    </div>
  );
}