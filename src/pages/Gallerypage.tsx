import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, LayoutGrid, List } from "lucide-react";
import { GalleryItem, GalleryRow } from "../component/GalleryItem";
import { ArtworkModal } from "../component/ArtworkModal";
import { ChatBotModal } from "../component/ChatBotModal";
import { useHeaderScroll } from "../hooks/useHandleScroll";
import { useGalleryPosts } from "../hooks/useGalleryPosts";
import { CATEGORIES, getCategory, type Category } from "../lib/category";
import { cn } from "../lib/utils";
import type { Post } from "../types";

const PAGE_SIZE = 12;

const SORTS = {
  default: { label: "소장순", compare: (a: Post, b: Post) => a.index_num - b.index_num },
  newest: {
    label: "최신 제작순",
    compare: (a: Post, b: Post) =>
      b.production_year.localeCompare(a.production_year) || a.index_num - b.index_num,
  },
  artist: { label: "작가명순", compare: (a: Post, b: Post) => a.artist_name.localeCompare(b.artist_name, "ko") },
} as const;
type SortKey = keyof typeof SORTS;

// 데스크톱(lg)에서 한 줄에 3~4장, 줄마다 아래 패턴을 순서대로 돌려 쓴다
// span: 12칸 그리드 기준 너비 / aspect: 이미지 비율 / offset: 살짝 내려서 엇갈리게
type Cell = { span: string; aspect: string; offset?: boolean };
const ROW_PATTERNS: Cell[][] = [
  // 균등 3장
  [
    { span: "lg:col-span-4", aspect: "aspect-4/5" },
    { span: "lg:col-span-4", aspect: "aspect-4/5", offset: true },
    { span: "lg:col-span-4", aspect: "aspect-4/5" },
  ],
  // 넓은 1장 + 세로 2장
  [
    { span: "lg:col-span-6", aspect: "aspect-4/3" },
    { span: "lg:col-span-3", aspect: "aspect-3/4", offset: true },
    { span: "lg:col-span-3", aspect: "aspect-3/4" },
  ],
  // 4장 지그재그
  [
    { span: "lg:col-span-3", aspect: "aspect-3/4" },
    { span: "lg:col-span-3", aspect: "aspect-square", offset: true },
    { span: "lg:col-span-3", aspect: "aspect-3/4" },
    { span: "lg:col-span-3", aspect: "aspect-square", offset: true },
  ],
  // 크기가 점점 커지는 3장
  [
    { span: "lg:col-span-3", aspect: "aspect-3/4", offset: true },
    { span: "lg:col-span-4", aspect: "aspect-square" },
    { span: "lg:col-span-5", aspect: "aspect-4/3", offset: true },
  ],
  // 가운데 강조
  [
    { span: "lg:col-span-3", aspect: "aspect-3/4", offset: true },
    { span: "lg:col-span-6", aspect: "aspect-16/10" },
    { span: "lg:col-span-3", aspect: "aspect-3/4", offset: true },
  ],
  // 세로 2장 + 넓은 1장
  [
    { span: "lg:col-span-3", aspect: "aspect-3/4" },
    { span: "lg:col-span-3", aspect: "aspect-3/4", offset: true },
    { span: "lg:col-span-6", aspect: "aspect-4/3" },
  ],
];

const buildLayout = (count: number) => {
  const cells: Cell[] = [];
  for (let row = 0; cells.length < count; row++) {
    cells.push(...ROW_PATTERNS[row % ROW_PATTERNS.length]);
  }
  return cells.slice(0, count);
};

export default function Gallery() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { posts, isLoading, error } = useGalleryPosts();

  const [category, setCategory] = useState<Category | "ALL">("ALL");
  const [sort, setSort] = useState<SortKey>("default");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Post | null>(null);

  useHeaderScroll(containerRef);

  const counts = useMemo(() => {
    const result = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
    posts.forEach((post) => result[getCategory(post)]++);
    return result;
  }, [posts]);

  const filtered = useMemo(
    () =>
      posts
        .filter((post) => category === "ALL" || getCategory(post) === category)
        .sort(SORTS[sort].compare),
    [posts, category, sort]
  );
  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const layout = useMemo(() => buildLayout(visible.length), [visible.length]);

  // 목록 맨 아래 감지 요소가 화면에 가까워지면 6개씩 더 보여준다
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = sentinelRef.current;
    if (!target || !hasMore) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisibleCount((n) => n + PAGE_SIZE);
      },
      { rootMargin: "400px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, visibleCount, view]);

  const changeCategory = (next: Category | "ALL") => {
    setCategory(next);
    setVisibleCount(PAGE_SIZE);
  };
  const changeSort = (next: SortKey) => {
    setSort(next);
    setVisibleCount(PAGE_SIZE);
  };
  const closeModal = useCallback(() => setSelected(null), []);

  const chips: { key: Category | "ALL"; count: number }[] = [
    { key: "ALL", count: posts.length },
    ...CATEGORIES.map((c) => ({ key: c, count: counts[c] })),
  ];

  return (
    <div ref={containerRef} className="min-h-screen bg-ink text-cream pt-32 md:pt-40 pb-24 px-6 md:px-10">
      <div className="max-w-7xl mx-auto">
        {/* 최상단: 첫 화면을 꽉 채워 타이틀과 카테고리까지만 보이게 (상단 패딩만큼 뺀 높이) */}
        <section className="flex min-h-[calc(100svh-8rem)] flex-col md:min-h-[calc(100svh-10rem)]">
          {/* 타이틀 */}
          <div className="flex flex-1 flex-col justify-center pb-12">
            <p className="font-display text-[11px] font-semibold tracking-[0.2em] text-cream/60">
              COLLECTION — {String(posts.length).padStart(2, "0")} WORKS
            </p>
            <h1 className="mt-4 font-display font-black leading-[0.85] tracking-[-0.03em] text-[clamp(3.5rem,13vw,10.5rem)]">
              THE GALLERY<span className="text-wine-bright">.</span>
            </h1>
            <p className="mt-10 max-w-sm text-[15px] leading-relaxed text-cream/75">
              회화와 디지털 아트, 종이 작업과 혼합 매체까지. 소장품을 한자리에서 둘러보고, 마음에 드는 작품을 눌러
              자세한 이야기를 만나보세요.
            </p>
          </div>

          {/* 필터 · 정렬 · 보기 방식 */}
          <div className="mb-8 flex flex-col gap-4 border-y border-cream/15 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {chips.map(({ key, count }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => changeCategory(key)}
                  aria-pressed={category === key}
                  className={cn(
                    "rounded-full border px-4 py-2.5 font-display text-[11px] font-bold tracking-[0.08em] transition-colors",
                    category === key
                      ? "border-cream bg-cream text-ink"
                      : "border-cream/30 text-cream hover:border-cream/70"
                  )}
                >
                  {key} <span className="opacity-50">{String(count).padStart(2, "0")}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="mr-1 font-display text-[11px] font-semibold tracking-[0.18em] text-cream/50">SORT</span>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => changeSort(e.target.value as SortKey)}
                  aria-label="정렬"
                  className="appearance-none rounded-md border border-cream/30 bg-ink py-2 pl-3 pr-8 text-sm text-cream focus:border-cream focus:outline-none"
                >
                  {Object.entries(SORTS).map(([key, { label }]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/60" />
              </div>
              {(
                [
                  ["grid", LayoutGrid, "그리드 보기"],
                  ["list", List, "리스트 보기"],
                ] as const
              ).map(([key, Icon, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setView(key)}
                  aria-label={label}
                  aria-pressed={view === key}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-md border transition-colors",
                    view === key ? "border-cream bg-cream text-ink" : "border-cream/30 text-cream hover:border-cream/70"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 작품 목록 */}
        {isLoading ? (
          <p className="py-32 text-center text-cream/50 animate-pulse">작품을 불러오는 중...</p>
        ) : error ? (
          <p className="py-32 text-center text-cream/50">작품을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
        ) : view === "grid" ? (
          <div className="mt-16 grid grid-cols-1 items-start gap-x-6 gap-y-14 md:grid-cols-12 lg:gap-y-20">
            {visible.map((post, i) => {
              const cell = layout[i];
              return (
                <div key={post.id} className={cn("md:col-span-6", cell.span, cell.offset && "lg:mt-16")}>
                  <GalleryItem post={post} onOpen={setSelected} eager={i < 4} aspect={cell.aspect} />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-8">
            {visible.map((post) => (
              <GalleryRow key={post.id} post={post} onOpen={setSelected} />
            ))}
          </div>
        )}

        {!isLoading && !error && (
          <div ref={sentinelRef} className="mt-24 flex justify-center">
            {!hasMore && filtered.length > 0 && (
              <p className="font-display text-[11px] font-semibold tracking-[0.18em] text-cream/40">
                END OF COLLECTION
              </p>
            )}
          </div>
        )}
      </div>

      <ArtworkModal post={selected} onClose={closeModal} />
      <ChatBotModal />
    </div>
  );
}
