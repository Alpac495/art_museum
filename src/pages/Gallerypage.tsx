import { useEffect, useRef, useCallback } from "react";
import { GalleryItem } from "../component/GalleryItem";
import { useHeaderScroll } from "../hooks/useHandleScroll";
import { useArtInfiniteScroll } from "../hooks/useInfiniteScroll";

export default function Gallery() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { posts, isLoading, hasMore, setPage } = useArtInfiniteScroll();
  const observerTarget = useRef<HTMLDivElement>(null);

  // GSAP를 걷어낸 순수 JS/CSS 로직 연결
  useHeaderScroll(containerRef);

  // setPage 호출을 최적화하기 위해 useCallback 사용
  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      // 3G 환경에서는 미리 로딩하는 것이 중요하므로 isIntersecting 시점에 즉시 호출
      if (entry.isIntersecting && !isLoading && hasMore) {
        setPage((prev) => prev + 1);
      }
    },
    [isLoading, hasMore, setPage]
  );

  useEffect(() => {
    if (!observerTarget.current) return;

    const observer = new IntersectionObserver(handleIntersect, {
      threshold: 0.1, // 1.0은 너무 엄격해서 3G 환경에서 로딩 속도가 늦게 느껴질 수 있음
      rootMargin: "400px", // 사용자가 바닥에 닿기 전(400px 전)에 미리 데이터를 가져옴
    });

    observer.observe(observerTarget.current);
    return () => observer.disconnect();
  }, [handleIntersect]);

  return (
    <div ref={containerRef} className="min-h-screen pt-24 pb-10 px-10 md:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {posts.map((post) => (
          <GalleryItem key={post.id} post={post} />
        ))}
      </div>

      {/* 로딩 지점: rootMargin 덕분에 사용자가 여기까지 오기 전에 다음 페이지 요청이 시작됩니다. */}
      <div ref={observerTarget} className="h-40 flex items-center justify-center">
        {isLoading && (
          <p className="text-white text-2xl font-bold animate-pulse">
            데이터를 더 불러오는 중...
          </p>
        )}
        {!hasMore && posts.length > 0 && (
          <p className="text-white text-2xl font-bold">
            모든 작품을 다 보셨습니다. 😊
          </p>
        )}
      </div>
    </div>
  );
}