import { useEffect, useState } from "react";
import type { Post } from "../types";
import { initialGalleryPromise } from "../supabase/postrest";

// 카테고리별 개수·정렬을 프론트에서 계산하기 위해 전체 작품을 한 번에 불러온다
// (화면에는 LOAD MORE로 6개씩 나눠 보여줌)
export const useGalleryPosts = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    initialGalleryPromise.then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        console.error("Fetch Error:", error);
        setError(true);
      } else {
        setPosts((data ?? []) as Post[]);
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return { posts, isLoading, error };
};
