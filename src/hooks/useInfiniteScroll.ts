import { useState, useEffect, useCallback } from 'react';
import type { Post } from '../types';
import { initialGalleryPromise, postgrest } from '../supabase/postrest';


export const useArtInfiniteScroll = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchMoreData = useCallback(async (isInitial = false) => {
    if (isLoading || !hasMore) return;
    setIsLoading(true);

    try {
      let data, error;

      if (isInitial) {
        // 2. [병렬화] 첫 로딩 시에는 이미 밖에서 시작된 Promise의 결과만 기다립니다.
        // 이 덕분에 'JS 실행 완료 시점'까지 기다릴 필요가 없어집니다.
        ({ data, error } = await initialGalleryPromise);
      } else {
        // 3. 무한 스크롤(page > 0) 시에는 기존처럼 새롭게 요청합니다.
        const from = page * 6;
        const to = from + 5;
        ({ data, error } = await postgrest
          .from('posts')
          .select('*')
          .order('index_num', { ascending: true })
          .range(from, to));
      }

      if (error) throw error;

      if (data) {
        const fetchedPosts = data as Post[];
        if (fetchedPosts.length === 0) {
          setHasMore(false);
        } else {
          setPosts((prev) => {
            const existingIds = new Set(prev.map(p => p.id));
            const uniqueNewPosts = fetchedPosts.filter(p => !existingIds.has(p.id));
            return [...prev, ...uniqueNewPosts];
          });
          if (fetchedPosts.length < 6) setHasMore(false);
        }
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  }, [page, isLoading, hasMore]);

  useEffect(() => {
    // page가 0이면 초기 Promise를 사용하고, 그 외엔 일반 호출을 합니다.
    fetchMoreData(page === 0);
  }, [page]);

  return { posts, isLoading, hasMore, setPage };
};