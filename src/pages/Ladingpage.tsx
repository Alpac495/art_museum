import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link, useLocation } from "react-router-dom";
import { useHeaderScroll } from "../hooks/useHandleScroll";

gsap.registerPlugin(ScrollTrigger);

// 가로 스크롤 전시 슬라이드 데이터
// 배경은 어두운 버건디에서 출발해 장마다 밝아지며, Featured 섹션은 세 번째 장과 같은 색을 쓴다
const exhibitions = [
  {
    no: "01",
    category: "TAPESTRY · 태피스트리",
    title: ["Woven", "Dreams."],
    subtitle: "과거의 실로 짠 현대의 몽상",
    desc: "중세의 거친 질감 속에 숨겨진 아름다움. 김돌 경의 세심한 손길 아래 거장의 과거가 다시 살아납니다.",
    img: "/images/중세 태피스트리.png",
    frame: "rect",
    bg: "bg-linear-to-r from-[#2c0f13] to-[#40151b]",
  },
  {
    no: "02",
    category: "SCULPTURE · 조각",
    title: ["Beyond", "Time."],
    subtitle: "전통과 현대의 경계에 선 조각",
    desc: "이 작품은 시대를 초월한 미학을 현대적인 감각으로 재해석합니다.",
    img: "/images/조각상.png",
    frame: "arch",
    bg: "bg-linear-to-r from-[#40151b] to-[#531b22]",
  },
  {
    no: "03",
    category: "STILL LIFE · 정물화",
    title: ["Still", "Life."],
    subtitle: "시간이 멈춘 캔버스: 정물화의 고요",
    desc: "사물들이 맺고 있는 침묵의 대화를 통해 일상의 아름다움을 재발견합니다. 빛과 그림자의 대비가 존재의 본질을 꿰뚫습니다.",
    img: "/images/정물화.jpeg",
    frame: "rect",
    bg: "bg-linear-to-r from-[#531b22] to-[#66222a]",
  },
] as const;

// 히어로 배경: 중심에서 퍼지는 점선 방사형 라인
const RAY_COUNT = 120;
function RadialLines() {
  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="ray-fade" cx="500" cy="230" r="620" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f4efe3" stopOpacity="0.05" />
          <stop offset="15%" stopColor="#f4efe3" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#f4efe3" stopOpacity="0.15" />
        </radialGradient>
      </defs>
      <g stroke="url(#ray-fade)" strokeWidth="1.2" strokeDasharray="9 13">
        {Array.from({ length: RAY_COUNT }, (_, i) => {
          const a = (i / RAY_COUNT) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={500 + Math.cos(a) * 30}
              y1={230 + Math.sin(a) * 30}
              x2={500 + Math.cos(a) * 900}
              y2={230 + Math.sin(a) * 900}
            />
          );
        })}
      </g>
      <circle cx="500" cy="230" r="3" fill="#f4efe3" />
    </svg>
  );
}

export default function Landing() {
  const containerRef = useRef<HTMLDivElement>(null);
  const horizontalSectionRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const horizontalTriggerRef = useRef<ScrollTrigger | null>(null);
  const featuredTriggerRef = useRef<ScrollTrigger | null>(null);

  // pin된 섹션은 고정(fixed) 상태일 때 getBoundingClientRect가 화면 기준 위치를 돌려주므로
  // 섹션 위치를 ScrollTrigger가 계산해 둔 start/end 값으로 구한다
  const scrollToId = (id: string) => {
    let top: number | undefined;
    const featured = featuredTriggerRef.current;

    if (id === "s1") {
      top = 0;
    } else if (id === "s2") {
      top = horizontalTriggerRef.current?.start;
    } else if (id === "s3" && featured) {
      // 고정은 섹션 하단이 화면 하단에 닿을 때 시작 → 섹션 상단 = start - (섹션 높이 - 화면 높이)
      const el = featured.trigger as HTMLElement;
      top = featured.start - Math.max(0, el.offsetHeight - window.innerHeight);
    } else if (id === "s4" && featured) {
      // VISIT이 Featured를 완전히 덮은 지점
      top = featured.end;
    } else {
      const element = document.getElementById(id);
      if (element) top = element.getBoundingClientRect().top + window.scrollY;
    }

    if (top !== undefined) window.scrollTo({ top, behavior: "smooth" });
  };

  useHeaderScroll(containerRef);

  // 헤더의 EXHIBITIONS / VISIT 클릭 시 해당 섹션으로 이동
  const location = useLocation();
  useEffect(() => {
    const section = (location.state as { section?: string } | null)?.section;
    if (!section) return;
    // pin 계산이 끝난 뒤 이동하도록 한 프레임 미룬다
    const id = requestAnimationFrame(() => scrollToId(section));
    return () => cancelAnimationFrame(id);
  }, [location.state]);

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

      // 3. Featured 고정 → VISIT이 아래에서 덮으며 올라옴
      // 섹션이 화면보다 길 수 있으므로 섹션 하단이 화면 하단에 닿을 때 고정한다
      const visitHeight = () => document.querySelector<HTMLElement>(".visit-section")?.offsetHeight ?? 0;
      featuredTriggerRef.current = ScrollTrigger.create({
        trigger: ".featured-section",
        start: "bottom bottom",
        end: () => `+=${visitHeight()}`,
        pin: true,
        pinSpacing: false,
        invalidateOnRefresh: true,
      });
      // 조각상 클로즈업: 섹션이 올라오는 동안 살짝 줌아웃
      gsap.fromTo(
        ".featured-bust",
        { scale: 1.12 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ".featured-section", start: "top bottom", end: "top top", scrub: true },
        }
      );
      // 캡션: 섹션이 화면에 들어오면 아래에서 차례로 떠오름 (위로 되돌아가면 다시 숨김)
      gsap.from(".featured-reveal", {
        y: 60,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: {
          trigger: ".featured-section",
          start: "top 55%",
          toggleActions: "play none none reverse",
        },
      });
      gsap.to(".featured-dim", {
        opacity: 0.6,
        ease: "none",
        scrollTrigger: {
          trigger: ".featured-section",
          start: "bottom bottom",
          end: () => `+=${visitHeight()}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="w-full bg-ink text-cream">
      <nav className="hidden md:flex fixed right-8 top-1/2 -translate-y-1/2 z-100 flex-col gap-4">
        {["s1", "s2", "s3", "s4"].map((id, idx) => (
          <button
            key={id}
            onClick={() => scrollToId(id)}
            className="w-3 h-3 rounded-full border border-cream bg-transparent opacity-50 hover:opacity-100 hover:scale-125 transition-all"
            aria-label={`Go to section ${idx + 1}`}
          />
        ))}
      </nav>
      {/* 1. Hero Section (Stacking) */}
      <section id="s1" className="hero-section h-screen w-full relative z-0 overflow-hidden bg-ink">
        <RadialLines />
        {/* 하단으로 갈수록 배경색에 녹아들게 */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ink to-transparent" />

        <p className="absolute right-6 md:right-10 top-28 md:top-32 max-w-xs text-sm leading-relaxed text-cream/90 break-keep z-10">
          중세의 태피스트리부터 고대 조각, 고요한 정물화까지.
          시대를 건너온 작품들이 오늘의 감각으로 다시 말을 겁니다.
        </p>

        <h1 className="absolute left-6 md:left-10 bottom-[18%] z-10 font-display font-black uppercase text-cream leading-[0.9] tracking-[-0.045em] text-[10vw] md:text-[8.5vw]">
          Where the past<br />
          looks back<br />
          at you.
        </h1>

        <div className="hidden md:block absolute right-10 bottom-[18%] z-10 text-right font-display text-[11px] font-semibold tracking-[0.2em] text-cream/70 leading-relaxed">
          NOW ON VIEW — 03<br />
          SCROLL ↓
        </div>
      </section>

      {/* 1-1. Now On View 타이틀 (Hero를 덮으며 올라옴) */}
      <section id="s2" className="relative z-10 bg-ink px-6 md:px-10 pt-28 pb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-cream/15 pb-10">
          <h2 className="font-display font-black uppercase text-cream leading-none tracking-[-0.045em] text-6xl md:text-7xl">
            Now on view
          </h2>
          <p className="max-w-xs text-sm leading-relaxed text-cream/75 break-keep">
            지금 전시 중인 세 개의 컬렉션. 스크롤을 내려 한 점씩 감상해 보세요.
          </p>
        </div>
      </section>

      {/* 2. Exhibition Horizontal Scroll Section */}
      {/* 이 컨테이너가 Now On View 다음에 고정되어 가로로 넘어갑니다 (z-10) */}
      <div ref={triggerRef} className="horizontal-overflow-hidden relative z-10 overflow-hidden">
        <div ref={horizontalSectionRef} className="flex flex-nowrap w-[300vw] h-screen">
          {exhibitions.map((item, idx) => (
            <section
              key={item.no}
              className={`horizontal-item w-screen h-screen shrink-0 flex items-center px-6 md:px-10 pt-20 pb-10 relative ${item.bg}`}
            >
              <div className="mx-auto w-full max-w-7xl h-full flex flex-col-reverse md:flex-row items-center justify-center md:justify-between gap-8 md:gap-16">
                {/* 왼쪽 텍스트 */}
                <div className="max-w-xl">
                  <span className="font-display text-[11px] font-semibold tracking-[0.2em] text-cream/80">
                    {item.no} · {item.category}
                  </span>
                  <h3 className="mt-4 md:mt-6 font-display font-black uppercase text-cream leading-[0.9] tracking-[-0.045em] text-5xl md:text-8xl">
                    {item.title[0]}<br />{item.title[1]}
                  </h3>
                  <hr className="mt-5 md:mt-8 w-16 border-0 h-px bg-cream/40" />
                  <h4 className="mt-5 md:mt-6 text-lg md:text-2xl font-semibold text-cream">{item.subtitle}</h4>
                  <p className="mt-3 md:mt-5 text-sm md:text-base leading-relaxed text-cream/85 break-keep">
                    {item.desc}
                  </p>
                  <Link
                    to="/gallery"
                    className="mt-6 md:mt-8 inline-block rounded-full bg-cream px-6 py-3 font-display text-xs font-bold tracking-[0.08em] text-ink hover:bg-white transition-colors"
                  >
                    VIEW THE WORK →
                  </Link>
                </div>

                {/* 오른쪽 이미지 프레임 */}
                {item.frame === "arch" ? (
                  <div className="w-3/5 max-w-60 md:w-full md:max-w-md shrink-0 rounded-t-full border border-cream/30 p-3">
                    <div className="relative aspect-3/4 rounded-t-full bg-black/25 flex items-end justify-center overflow-hidden">
                      <img
                        src={item.img}
                        alt={item.subtitle}
                        className="h-[92%] w-auto max-w-none object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)] select-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-full max-w-md md:max-w-xl shrink-0 border border-cream/30 p-3">
                    <div className="aspect-4/3 bg-black/25 overflow-hidden">
                      <img src={item.img} alt={item.subtitle} className="w-full h-full object-cover select-none" />
                    </div>
                  </div>
                )}
              </div>

              {/* 슬라이드 번호 */}
              <span className="absolute right-6 md:right-10 bottom-8 font-display text-[11px] font-semibold tracking-[0.2em] text-cream/60">
                {String(idx + 1).padStart(2, "0")} / {String(exhibitions.length).padStart(2, "0")}
              </span>
            </section>
          ))}
        </div>
      </div>

      {/* 2-1. 흐르는 띠: 가로 스크롤과 Featured 사이의 쉼표 */}
      <div className="relative z-20 bg-ink border-y border-cream/15 py-6 md:py-8 overflow-hidden" aria-hidden="true">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {Array.from({ length: 3 }).flatMap((_, i) =>
                ["Special Guest", "Master Heinrich", "Sculptor"].map((word) => (
                  <span
                    key={`${i}-${word}`}
                    className="flex items-center font-display font-black uppercase text-cream text-3xl md:text-5xl tracking-[-0.03em] whitespace-nowrap"
                  >
                    {word}
                    <span className="mx-6 md:mx-10 inline-block h-2.5 w-2.5 md:h-3 md:w-3 bg-wine-bright" />
                  </span>
                ))
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Featured Section: 조각상 머리·흉곽 클로즈업 → VISIT이 덮으며 올라옴 */}
      <section id="s3" className="featured-section relative z-20 w-full h-screen overflow-hidden bg-linear-to-r from-[#531b22] to-[#66222a]">
        {/* 들어올 때 살짝 줌아웃되는 래퍼 (GSAP이 scale을 조절) */}
        <div className="featured-bust absolute inset-0">
          {/*
            원본 1280×722 중 조각상은 y 76~721, 머리 중심 x ≈ 50.5%.
            이미지 높이를 화면의 348%로 키우면 머리~흉곽이 화면 높이를 채운다.
          */}
          <img
            src="/images/조각상.png"
            alt="마스터 하인리히의 조각상 (머리와 흉곽 부분)"
            className="absolute left-1/2 top-0 h-[348vh] w-auto max-w-none -translate-x-[50.5%] -translate-y-[29.5vh] drop-shadow-[0_40px_60px_rgba(0,0,0,0.55)] select-none"
          />
        </div>
        {/* 캡션이 잘 읽히도록 조각상 위에 까는 반투명 검정 배경 */}
        <div className="pointer-events-none absolute inset-0 bg-black/65" />

        {/* 캡션 */}
        <div className="relative h-full flex items-center px-6 md:px-10">
          <div className="mx-auto w-full max-w-7xl">
            <div className="max-w-xl">
              <span className="featured-reveal font-display text-[11px] font-semibold tracking-[0.2em] text-cream/80">
                SPECIAL GUEST · HEINRICH WERNER
              </span>
              <h2 className="featured-reveal mt-6 font-display font-black uppercase text-cream leading-[0.9] tracking-[-0.045em] text-6xl md:text-8xl">
                Master<br />Heinrich.
              </h2>
              <hr className="featured-reveal mt-5 md:mt-8 w-16 border-0 h-px bg-cream/40" />
              <h3 className="featured-reveal mt-5 md:mt-6 text-xl md:text-2xl font-semibold text-cream">
                마스터 하인리히의 일생을 건 대작
              </h3>
              <p className="featured-reveal mt-5 text-sm md:text-base leading-relaxed text-cream/85 break-keep">
                작품의 질감과 곡선은 관람객에게 깊은 몰입감을 선사합니다.
                전통과 현대의 경계에 선 조각을 가까이에서 만나보세요.
              </p>
              <Link
                to="/gallery"
                className="featured-reveal mt-8 inline-block rounded-full bg-cream px-6 py-3 font-display text-xs font-bold tracking-[0.08em] text-ink hover:bg-white transition-colors"
              >
                VIEW THE WORK →
              </Link>
            </div>
          </div>
        </div>

        {/* VISIT이 덮으며 올라올 때 점점 어두워지는 막 */}
        <div className="featured-dim pointer-events-none absolute inset-0 z-10 bg-black opacity-0" />
      </section>

      {/* 4. Visit Section */}
      <section id="s4" className="visit-section relative z-30 w-full min-h-screen flex items-end overflow-hidden">
        <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover">
          <source src="/videos/landing_video.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/60" />

        <div className="relative z-10 w-full px-6 md:px-10 pb-12 flex flex-col md:flex-row md:items-end justify-between gap-10">
          <Link to="/gallery" className="group">
            <h2 className="font-display font-black uppercase text-cream leading-none tracking-[-0.045em] text-7xl md:text-9xl group-hover:opacity-80 transition-opacity">
              Visit<span className="inline-block ml-4 text-5xl md:text-7xl transition-transform group-hover:translate-x-2">→</span>
            </h2>
          </Link>

          <div className="flex flex-wrap items-end gap-8 md:gap-10">
            {[
              { label: "HOURS", value: "[운영 시간]" },
              { label: "LOCATION", value: "[주소]" },
              { label: "ADMISSION", value: "[입장료]" },
            ].map(({ label, value }) => (
              <div key={label}>
                <span className="block font-display text-[11px] font-semibold tracking-[0.2em] text-cream/75">
                  {label}
                </span>
                <span className="mt-1 block text-sm font-semibold text-cream">{value}</span>
              </div>
            ))}
            <Link
              to="/gallery"
              className="rounded-full bg-cream px-6 py-3 font-display text-xs font-bold tracking-[0.08em] text-ink hover:bg-white transition-colors"
            >
              ENTER GALLERY →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}