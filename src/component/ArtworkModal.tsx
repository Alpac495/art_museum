import { useEffect } from "react";
import { X } from "lucide-react";
import type { Post } from "../types";
import { getCategory } from "../lib/category";

// 작품 상세 모달 (기존 카드 뒤집기 대신)
export function ArtworkModal({ post, onClose }: { post: Post | null; onClose: () => void }) {
  useEffect(() => {
    if (!post) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
      className="fixed inset-0 z-60 flex items-center justify-center bg-ink/95 p-4 md:p-10"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="닫기"
        onClick={onClose}
        className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full border border-cream/30 text-cream hover:bg-cream hover:text-ink transition-colors"
      >
        <X className="h-5 w-5" />
      </button>

      <div
        className="grid w-full max-w-6xl max-h-full overflow-y-auto gap-8 md:grid-cols-[1.3fr_1fr] md:gap-12 items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={`${post.file_url}?v=${post.id}`}
          alt={post.title}
          className="w-full max-h-[75vh] object-contain"
        />

        <div className="text-cream">
          <p className="font-display text-[11px] font-semibold tracking-[0.18em] text-cream/50">
            {String(post.index_num + 1).padStart(2, "0")} — {getCategory(post)}
          </p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold leading-tight">{post.title}</h2>
          <p className="mt-2 text-cream/70">{post.artist_name}</p>

          <dl className="mt-8 grid grid-cols-[6rem_1fr] gap-y-3 border-t border-cream/15 pt-6 text-sm">
            <dt className="font-display text-[11px] font-semibold tracking-[0.18em] text-cream/40">YEAR</dt>
            <dd className="text-cream/80">{post.production_year}</dd>
            <dt className="font-display text-[11px] font-semibold tracking-[0.18em] text-cream/40">MEDIUM</dt>
            <dd className="text-cream/80">{post.materials}</dd>
            <dt className="font-display text-[11px] font-semibold tracking-[0.18em] text-cream/40">SIZE</dt>
            <dd className="text-cream/80">{post.dimensions}</dd>
          </dl>

          {post.content && (
            <p className="mt-8 text-sm leading-relaxed text-cream/60 whitespace-pre-line">{post.content}</p>
          )}
        </div>
      </div>
    </div>
  );
}
