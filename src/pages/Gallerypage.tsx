import { useEffect, useRef, useCallback } from "react";
import { GalleryItem } from "../component/GalleryItem";
import { ChatBotModal } from "../component/ChatBotModal";
import { useHeaderScroll } from "../hooks/useHandleScroll";
import { useArtInfiniteScroll } from "../hooks/useInfiniteScroll";

export default function Gallery() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { posts, isLoading, hasMore, setPage } = useArtInfiniteScroll();
  const observerTarget = useRef<HTMLDivElement>(null);

  useHeaderScroll(containerRef);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && !isLoading && hasMore) {
        setPage((prev) => prev + 1);
      }
    },
    [isLoading, hasMore, setPage]
  );

  useEffect(() => {
    if (!observerTarget.current) return;

    const observer = new IntersectionObserver(handleIntersect, {
      threshold: 0.1,
      rootMargin: "400px",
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

      <ChatBotModal />
    </div>
  );
}