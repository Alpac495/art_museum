import { useEffect, useRef, useState, useCallback } from "react";
import { supabase } from "../supabase/client";
import { GalleryItem } from "../component/GalleryItem";
import { useHeaderScroll } from "../hooks/useHandleScroll";


interface Post {
  id: string;
  created_at: string;
  title: string;
  artist_name: string;     // 추가
  production_year: string; // 추가
  materials: string;       // 추가
  dimensions: string;      // 추가
  content: string;         // 작품 해설
  file_url: string;
  file_type: 'image' | 'video';
}

const ITEMS_PER_PAGE = 9; // 한 번에 가져올 개수

export function Gallery() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true); // 더 가져올 데이터가 있는지 확인
  const [loading, setLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<HTMLDivElement>(null); // 바닥 감지용 레퍼런스

  useHeaderScroll(containerRef);

  // 데이터 fetch 함수
  const fetchPosts = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    
    // range를 이용한 페이징 처리
    const from = page * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;

    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false }) // 최신순 정렬
      .range(from, to);

    if (error) {
      console.error("Error fetching posts:", error);
    } else {
      if (data.length < ITEMS_PER_PAGE) {
        setHasMore(false); // 가져온 데이터가 요청량보다 적으면 마지막 페이지
      }
      setPosts((prev) => [...prev, ...data]);
      setPage((prev) => prev + 1);
    }
    setLoading(false);
  }, [page, loading, hasMore]);

  // Intersection Observer 설정
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          fetchPosts();
        }
      },
      { threshold: 0.5 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => observer.disconnect();
  }, [fetchPosts, hasMore, loading]);

  return (
    <div ref={containerRef} className="min-h-screen pt-24 pb-10 px-10 md:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {posts.map((post) => (
          <GalleryItem key={post.id} post={post} />
        ))}
      </div>

      {/* 바닥 감지 포인트 */}
      <div ref={observerRef} className="h-20 w-full flex justify-center items-center">
        {loading && <p className="text-gray-500">작품을 불러오는 중...</p>}
        {!hasMore && posts.length > 0 && (
          <p className="text-gray-400">모든 전시물을 확인했습니다.</p>
        )}
      </div>
    </div>
  );
}