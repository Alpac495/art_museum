import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link, useLocation } from "react-router-dom";
import { useHeaderScroll } from "../hooks/useHandleScroll";

gsap.registerPlugin(ScrollTrigger);

// 가로 스크롤 전시 슬라이드 데이터
const exhibitions = [
  {
    no: "01",
    category: "TAPESTRY · 태피스트리",
    title: ["Woven", "Dreams."],
    subtitle: "과거의 실로 짠 현대의 몽상",
    desc: "중세의 거친 질감 속에 숨겨진 아름다움. 김돌 경의 세심한 손길 아래 거장의 과거가 다시 살아납니다.",
    img: "/images/중세 태피스트리.png",
    frame: "rect",
  },
  {
    no: "02",
    category: "SCULPTURE · 조각",
    title: ["Beyond", "Time."],
    subtitle: "전통과 현대의 경계에 선 조각",
    desc: "이 작품은 시대를 초월한 미학을 현대적인 감각으로 재해석합니다.",
    img: "/images/조각상.webp",
    frame: "arch",
  },
  {
    no: "03",
    category: "STILL LIFE · 정물화",
    title: ["Still", "Life."],
    subtitle: "시간이 멈춘 캔버스: 정물화의 고요",
    desc: "사물들이 맺고 있는 침묵의 대화를 통해 일상의 아름다움을 재발견합니다. 빛과 그림자의 대비가 존재의 본질을 꿰뚫습니다.",
    img: "/images/정물화.jpeg",
    frame: "rect",
  },
] as const;

export default function Landing() {
  const containerRef = useRef<HTMLDivElement>(null);
  const horizontalSectionRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);

  const horizontalTriggerRef = useRef<ScrollTrigger | null>(null);
  const featuredTriggerRef = useRef<ScrollTrigger | null>(null);

  // pin된 섹션은 고정(fixed) 상태일 때 getBoundingClientRect가 화면 기준 위치를 돌려주므로
  // 섹션 위치를 ScrollTrigger가 계산해 둔 start 값으로 구한다
  const scrollToId = (id: string) => {
    let top: number | undefined;

    if (id === "s1") {
      top = 0;
    } else if (id === "s2") {
      top = horizontalTriggerRef.current?.start;
    } else if (id === "s3") {
      top = featuredTriggerRef.current?.start;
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
    const ctx = gsap.context(() => {
      // 1. Hero Section Stacking (고정) + 벗어나는 동안 아치는 커지고 타이틀은 좌우로 벌어짐
      // 고정과 애니메이션을 한 타임라인에 묶는다.
      // (고정된 요소를 trigger로 하는 별도 ScrollTrigger는 시작점이 고정 구간만큼 뒤로 밀리기 때문)
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "bottom top",
            pin: true,
            pinSpacing: false,
            scrub: true,
          },
        })
        .to(".hero-arch", { scale: 1.15 }, 0)
        .to(".hero-title-left", { xPercent: -25, opacity: 0 }, 0)
        .to(".hero-title-right", { xPercent: 25, opacity: 0 }, 0);
      // 2. Exhibition 가로 스크롤 + 흐르는 띠·Featured가 덮으며 올라옴
      // pinSpacing을 끄고 투명 스페이서(가로 이동 거리만큼)를 직접 둔다.
      // → 가로 이동이 끝나는 순간 띠가 화면 아래에 닿고, 띠·Featured가 마지막 슬라이드를 덮는다.
      const scrollLength = () => spacerRef.current?.offsetHeight ?? 0;
      ScrollTrigger.create({
        trigger: triggerRef.current,
        start: "top top",
        // 가로 이동 + Featured가 화면을 완전히 덮을 때까지 고정
        end: () => `+=${scrollLength() + window.innerHeight + (marqueeRef.current?.offsetHeight ?? 0)}`,
        pin: true,
        pinSpacing: false,
        invalidateOnRefresh: true,
      });

      const pinSections = gsap.utils.toArray<HTMLElement>(".horizontal-item");
      const horizontalTween = gsap.to(pinSections, {
        xPercent: -100 * (pinSections.length - 1),
        ease: "none",
        scrollTrigger: {
          trigger: triggerRef.current,
          scrub: 1,
          start: "top top",
          end: () => `+=${scrollLength()}`,
          invalidateOnRefresh: true,
        },
      });
      horizontalTriggerRef.current = horizontalTween.scrollTrigger ?? null;

      // 3. Featured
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

      // 4. Visit이 Featured를 덮으며 올라옴
      // Featured가 화면을 꽉 채운 순간부터 화면 높이만큼만 고정하고, 그동안 살짝 축소·어둡게
      const featuredTimeline = gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".featured-section",
            start: "top top",
            end: "bottom top",
            pin: true,
            pinSpacing: false,
            scrub: true,
          },
        })
        .to(".featured-inner", { scale: 0.95 }, 0)
        .to(".featured-dim", { opacity: 0.6 }, 0);
      featuredTriggerRef.current = featuredTimeline.scrollTrigger ?? null;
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
      {/* 1. Hero Section (Stacking): 미술관 벽감(아치) 속 영상 + 양옆으로 갈라진 타이틀 */}
      <section id="s1" className="hero-section h-screen w-full relative z-0 overflow-hidden bg-ink">
        {/* 아래쪽에서 올라오는 버건디 빛: 이후 섹션의 버건디 흐름의 출발점 */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_100%,#3a1218_0%,transparent_70%)]" />

        {/* 아치형 벽감 */}
        <div className="hero-arch absolute left-1/2 bottom-0 -translate-x-1/2 w-[72vw] h-[62vh] md:w-[min(34vw,460px)] md:h-[80vh] origin-bottom rounded-t-full border border-b-0 border-cream/25 p-2 md:p-3">
          <div className="relative w-full h-full rounded-t-full overflow-hidden">
            <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover sepia-[.35] brightness-75">
              <source src="/videos/museum_intro.mp4" type="video/mp4" />
            </video>
            {/* 영상을 버건디 톤으로 물들임 */}
            <div className="absolute inset-0 bg-[#531b22] mix-blend-multiply opacity-60" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ink/80 to-transparent" />
          </div>
        </div>

        {/* 타이틀: 아치를 사이에 두고 좌우로 갈라짐 */}
        <h1 className="font-display font-black uppercase text-cream leading-[0.9] tracking-[-0.045em] text-[11vw] md:text-[5.6vw]">
          <span className="hero-title-left absolute left-6 md:left-10 top-24 md:top-[22%] z-10 block">
            Where<br />the past
          </span>
          <span className="hero-title-right absolute right-6 md:right-10 bottom-10 md:bottom-auto md:top-[58%] z-10 block text-right">
            looks back<br />at you.
          </span>
        </h1>

        <div className="hidden md:block absolute left-10 bottom-10 z-10 font-display text-[11px] font-semibold tracking-[0.2em] text-cream/70 leading-relaxed">
          NOW ON VIEW — 03
        </div>
        <div className="hidden md:block absolute right-10 bottom-10 z-10 font-display text-[11px] font-semibold tracking-[0.2em] text-cream/70">
          SCROLL ↓
        </div>
      </section>

      {/* 1-1. Now On View 타이틀 (Hero를 덮으며 올라옴) */}
      <section
        id="s2"
        className="relative z-10 px-6 md:px-10 pt-28 pb-12 bg-[radial-gradient(ellipse_55%_70%_at_50%_15%,#3a1218_0%,transparent_75%),linear-gradient(to_bottom,#1f0e11_0%,transparent_100%),linear-gradient(to_right,#2c0f13_0%,#40151b_100%)]"
      >
        {/*
          배경: 히어로 바닥의 버건디 빛을 이어받아, 아래쪽은 가로 스크롤 첫 장과 같은 좌→우 그라데이션으로 녹아든다.
          윗변이 히어로를 덮으며 올라올 때 경계선이 보이지 않도록 위쪽으로 번지는 가장자리를 덧붙인다.
        */}
        <div className="pointer-events-none absolute inset-x-0 bottom-full h-32 bg-linear-to-b from-transparent to-[#1f0e11]" />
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
        {/*
          배경: 300vw 전체를 하나의 그라데이션으로 칠한다 (슬라이드 사이 경계 없음).
          어두움→밝음→어두움→밝음으로 왕복해 첫 장은 Now On View와, 마지막 장은 흐르는 띠와 색이 그대로 이어진다.
        */}
        <div
          ref={horizontalSectionRef}
          className="flex flex-nowrap w-[300vw] h-screen bg-[linear-gradient(to_right,#2c0f13_0%,#40151b_33.333%,#2c0f13_66.667%,#40151b_100%)]"
        >
          {exhibitions.map((item, idx) => (
            <section
              key={item.no}
              className={`horizontal-item w-screen h-screen shrink-0 flex items-center px-6 md:px-10 pt-20 pb-10 relative`}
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

      {/* 가로 이동 거리만큼의 투명 스페이서: 이 구간 동안 가로 스크롤이 고정된 채 진행된다 */}
      <div ref={spacerRef} className="h-[100vw] pointer-events-none" aria-hidden="true" />

      {/* 2-1. 흐르는 띠: 가로 스크롤과 Featured 사이의 쉼표 */}
      {/* 크림 반전: 버건디 슬라이드와 어두운 Featured 사이를 밝게 끊어 주는 쉼표 */}
      <div
        ref={marqueeRef}
        className="relative z-20 border-y border-[#2c0f13]/10 py-6 md:py-8 overflow-hidden bg-[#e8dcc8]"
        aria-hidden="true"
      >
        <div className="flex w-max animate-marquee">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {Array.from({ length: 3 }).flatMap((_, i) =>
                ["Special Guest", "Master Sculptor", "Heinrich Werner"].map((word) => (
                  <span
                    key={`${i}-${word}`}
                    className="flex items-center font-display font-black uppercase text-[#2c0f13] text-3xl md:text-5xl tracking-[-0.03em] whitespace-nowrap"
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

      {/* 3. Featured Section: 띠와 함께 가로 스크롤을 덮으며 올라오는 마스터피스(천사상) */}
      {/* 하이라이트: 버건디 작품들과 대비되도록 검은 전시실에 조명 하나만 비춘 분위기 */}
      <section id="s3" className="featured-section relative z-20 w-full h-screen overflow-hidden bg-ink">
        {/* Visit이 덮는 동안 살짝 작아지는 래퍼 (pin된 섹션 자체에는 transform을 주지 않는다) */}
        <div className="featured-inner relative h-full origin-center">
        {/* 조각상 뒤에서 위로부터 떨어지는 따뜻한 스포트라이트 */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_40%_80%_at_50%_0%,rgba(244,239,227,0.22)_0%,rgba(244,239,227,0.06)_45%,transparent_75%)]" />
        {/* 들어올 때 살짝 줌아웃되는 래퍼 (GSAP이 scale을 조절) */}
        <div className="featured-bust absolute inset-0">
          {/*
            원본 1666×2400 세로형(배경 투명). 치켜든 손끝(위 3%)부터 허리 아래까지 담긴 구도라
            화면 높이에 맞춰 바닥에 붙이면 손끝이 위쪽에 살짝 남고 얼굴(위 46%)이 화면 가운데쯤 온다.
            화면 가운데에 두고, 캡션은 그 위에 겹쳐 올린다.
          */}
          <img
            src="/images/마스터피스.webp"
            alt="마스터 하인리히의 조각상: 한 손을 하늘로 치켜든 날개 달린 천사상"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 h-screen w-auto max-w-none brightness-110 select-none"
            style={{
              // 날개가 잘린 좌우 끝과 허리 아래 잘린 끝을 투명하게 녹여, 어둠 속으로 이어지는 것처럼 보이게 한다
              // (두 그라데이션이 겹치는 부분만 보이도록 intersect)
              maskImage:
                "linear-gradient(to right, transparent 0%, black 14%, black 82%, transparent 100%), linear-gradient(to top, transparent 0%, black 22%)",
              maskComposite: "intersect",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 14%, black 82%, transparent 100%), linear-gradient(to top, transparent 0%, black 22%)",
              WebkitMaskComposite: "source-in",
            }}
          />
        </div>
        {/* 캡션이 있는 왼쪽만 어둡게 가라앉히고, 조각상은 조명 아래 그대로 드러낸다 */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-ink/90 via-ink/40 to-transparent" />
        {/* 가장자리를 어둡게 눌러 시선을 조각상에 모으는 비네트 */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_95%_at_50%_40%,transparent_55%,rgba(14,13,12,0.85)_100%)]" />

        {/* 캡션 */}
        <div className="relative h-full flex items-center px-6 md:px-10">
          <div className="mx-auto w-full max-w-7xl">
            <div className="max-w-xl">
              <span className="featured-reveal font-display text-[11px] font-semibold tracking-[0.2em] text-cream/80">
                SPECIAL GUEST · MASTER SCULPTOR
              </span>
              <h2 className="featured-reveal mt-6 font-display font-black text-cream leading-[0.9] tracking-[-0.045em] text-6xl md:text-8xl">
                HEINRICH<br />WERNER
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
        {/* Visit이 덮는 동안 점점 어두워지는 막 */}
        <div className="featured-dim pointer-events-none absolute inset-0 bg-ink opacity-0" />
        </div>
      </section>

      {/* 4. Visit Section: 고정된 Featured 위를 덮으며 올라옴 */}
      <section id="s4" className="visit-section relative z-30 w-full min-h-screen flex items-end overflow-hidden">
        <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover">
          <source src="/videos/landing_video.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/60" />

        <div className="relative z-10 w-full px-6 md:px-10 pb-12 flex flex-col md:flex-row-reverse md:items-end justify-between gap-10">
          <Link to="/gallery" className="group">
            {/* leading-none이어도 글자 아래에 디센더 여백(약 0.17em)이 남는다.
                옆 항목 값 텍스트의 아래 여백(약 5px)만큼만 남기고 내려서 글자 밑선을 맞춘다 */}
            <h2 className="font-display font-black uppercase text-cream leading-none tracking-[-0.045em] text-7xl md:text-9xl md:translate-y-[calc(0.17em-5px)] group-hover:opacity-80 transition-opacity">
              Visit
              {/* 반으로 잘린 화살표(아래쪽 날개 없음): 축의 아래 끝이 글자 밑선에 닿도록 baseline 정렬 */}
              <svg
                viewBox="0 0 120 50"
                aria-hidden="true"
                className="inline-block align-baseline ml-[0.15em] w-[0.96em] h-[0.4em] fill-current transition-transform duration-300 group-hover:translate-x-[0.08em]"
              >
                <polygon points="0,50 120,50 82,12 73.5,20.5 91,38 0,38" />
              </svg>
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
          </div>
        </div>
      </section>
    </div>
  );
}