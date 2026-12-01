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
        ({ data, error } = await initialGalleryPromise);
      } else {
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
    fetchMoreData(page === 0);
  }, [page]);

  return { posts, isLoading, hasMore, setPage };
};