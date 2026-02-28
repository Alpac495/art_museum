import { useEffect, useRef, useState } from "react";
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
// Gallery.tsx (최적화 안 된 버전)
export function Gallery() {
    const [posts, setPosts] = useState<Post[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);

    useHeaderScroll(containerRef);
  
    // 최악의 포인트 1: 모든 데이터를 한 번에 가져옴
    useEffect(() => {
      async function fetchPosts() {
        const { data } = await supabase.from('posts').select('*');
        if(data)
        console.log(data[0]?.file_url);
        setPosts(data || []);
      }
      fetchPosts();
    }, []);
  
    return (
      // 1. 전체 배경색과 최소 높이를 명확히 잡습니다.
    <div ref={containerRef} className="min-h-screen pt-24 pb-10 px-10 md:px-8">
    {/* 2. 그리드 너비를 전체(w-full)로 잡고, max-width로 너무 퍼지지 않게 조절합니다. */}
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
      {posts.map((post) => (
        <GalleryItem key={post.id} post={post} />
      ))}
    </div>
  </div>
    );
  }