import type { Post } from "../types";
import { getCategory } from "../lib/category";
import { cn } from "../lib/utils";

type Props = {
  post: Post;
  onOpen: (post: Post) => void;
  eager?: boolean;
  aspect?: string; // 그리드에서 이미지 비율을 고정할 때 (예: "aspect-3/4")
};

const workNo = (post: Post) => String(post.index_num + 1).padStart(2, "0");

// 그리드 보기: 이미지 + 아래 캡션
export function GalleryItem({ post, onOpen, eager, aspect }: Props) {
  return (
    <button type="button" onClick={() => onOpen(post)} className="group block w-full text-left">
      <div className="overflow-hidden bg-stone-900">
        <img
          src={`${post.file_url}?v=${post.id}`}
          alt={post.title}
          className={cn(
            "block w-full h-auto object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]",
            aspect ?? "min-h-60"
          )}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      <p className="mt-4 font-display text-[11px] font-semibold tracking-[0.18em] text-cream/50">
        {workNo(post)} — {getCategory(post)}
      </p>
      <h3 className="mt-1.5 text-xl font-semibold text-cream group-hover:text-cream/80 transition-colors">
        {post.title}
      </h3>
      <p className="mt-1 text-sm text-cream/50">
        {post.artist_name} · {post.production_year}
      </p>
    </button>
  );
}

// 리스트 보기: 한 줄 요약
export function GalleryRow({ post, onOpen }: Props) {
  return (
    <button
      type="button"
      onClick={() => onOpen(post)}
      className="group grid w-full grid-cols-[2.5rem_5rem_1fr] md:grid-cols-[3rem_7rem_1fr_12rem_5rem] items-center gap-4 md:gap-6 border-b border-cream/10 py-4 text-left hover:bg-cream/3 transition-colors"
    >
      <span className="font-display text-xs font-semibold tracking-[0.18em] text-cream/40">{workNo(post)}</span>
      <img
        src={`${post.file_url}?v=${post.id}`}
        alt={post.title}
        className="aspect-4/3 w-full object-cover bg-stone-900"
        loading="lazy"
        decoding="async"
      />
      <span>
        <span className="block text-lg font-semibold text-cream">{post.title}</span>
        <span className="block text-sm text-cream/50">{post.artist_name}</span>
      </span>
      <span className="hidden md:block font-display text-[11px] font-semibold tracking-[0.18em] text-cream/50">
        {getCategory(post)}
      </span>
      <span className="hidden md:block text-sm text-cream/50 text-right">{post.production_year}</span>
    </button>
  );
}
