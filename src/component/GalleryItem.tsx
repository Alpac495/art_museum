import { useState} from 'react';

// 개별 카드 컴포넌트
export function GalleryItem({ post }: { post: any }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="relative w-full aspect-4/5 min-h-[400px] perspective-1000 cursor-pointer"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className={`flip-card-inner w-full h-full ${isFlipped ? 'is-flipped' : ''}`}>
        
        {/* 앞면: 이미지 */}
        <div className="flip-front bg-stone-900 border border-white/10 overflow-hidden">
          <img 
            src={`${post.file_url}?v=${post.id}`} 
            alt={post.title} 
            className="w-full h-full object-cover" 
          />
          {/* 하단에 살짝 제목만 노출 (옵션) */}
          <div className="absolute bottom-0 w-full p-4 bg-linear-to-t from-black to-transparent">
            <p className="text-white text-sm font-light italic">{post.title}</p>
          </div>
        </div>

        {/* 뒷면: 상세 캡션 */}
        <div className="flip-back bg-stone-900 border border-white/20 p-6 flex flex-col justify-center text-left">
          <div className="border-l border-white/30 pl-4">
            <p className="text-stone-500 text-[10px] uppercase tracking-tighter">Artist</p>
            <h4 className="text-white text-lg font-light mb-4">{post.artist_name}</h4>
            
            <p className="text-stone-500 text-[10px] uppercase tracking-tighter">Title</p>
            <h4 className="text-white text-base italic font-serif mb-4">{`<${post.title} >`}</h4>
            
            <p className="text-stone-400 text-xs leading-relaxed font-light">
              {post.materials} <br />
              {post.production_year} <br />
              {`${post.dimensions} cm`}
            </p>
          </div>
          <p className="mt-6 text-stone-500 text-[11px] leading-relaxed italic line-clamp-4">
            {post.content}
          </p>
        </div>

      </div>
    </div>
  );
}