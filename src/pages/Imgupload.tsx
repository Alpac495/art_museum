import { useRef, useState } from 'react';
import { postgrest } from '../supabase/postrest';
import { storage } from '../supabase/storage';

export default function Imgupload() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [artistName, setArtistName] = useState('');
  const [productionYear, setProductionYear] = useState('');
  const [materials, setMaterials] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title || !artistName) return alert("작가명과 제목, 파일을 모두 입력해주세요.");

    try {
      setLoading(true);
      const bucketName = 'art_post'; 
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      // 1. Storage 업로드
      const { error: storageError } = await storage
        .from(bucketName)
        .upload(filePath, file);

      if (storageError) throw storageError;

      // 2. Public URL 가져오기
      const { data: { publicUrl } } = storage
        .from(bucketName)
        .getPublicUrl(filePath);

      // 3. Database 저장 (새로운 컬럼 포함)
      const { error: dbError } = await postgrest
        .from('posts') 
        .insert([
          { 
            title, 
            artist_name: artistName,
            production_year: productionYear,
            materials,
            dimensions,
            content, 
            file_url: publicUrl,
            file_type: file.type.startsWith('video/') ? 'video' : 'image'
          }
        ]);

      if (dbError) throw dbError;

      alert('성공적으로 등록되었습니다!');
      
      // 초기화
      setTitle('');
      setArtistName('');
      setProductionYear('');
      setMaterials('');
      setDimensions('');
      setContent('');
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (error) {
      alert((error instanceof Error ? error.message : String(error)) + ' 실패했다요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleUpload} className="max-w-3xl mx-auto p-10 bg-stone-900 rounded-lg border border-white/10 flex flex-col gap-8 shadow-2xl mt-20">
      <h2 className="text-white text-2xl font-light tracking-[0.3em] border-b border-white/10 pb-6 text-center">
        ARTWORK REGISTRATION
      </h2>
      
      {/* 2열 배치 그리드 영역 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 작가명 */}
        <div className="flex flex-col gap-2">
          <label className="text-stone-400 text-[10px] uppercase tracking-[0.2em]">Artist Name</label>
          <input 
            type="text"
            value={artistName}
            onChange={(e) => setArtistName(e.target.value)}
            placeholder="Artist's full name"
            className="bg-black border border-white/10 p-3 text-white focus:outline-none focus:border-white/50 transition-all font-light"
            required
          />
        </div>

        {/* 작품 제목 */}
        <div className="flex flex-col gap-2">
          <label className="text-stone-400 text-[10px] uppercase tracking-[0.2em]">Title</label>
          <input 
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Artwork title"
            className="bg-black border border-white/10 p-3 text-white focus:outline-none focus:border-white/50 transition-all font-light"
            required
          />
        </div>

        {/* 제작 연도 */}
        <div className="flex flex-col gap-2">
          <label className="text-stone-400 text-[10px] uppercase tracking-[0.2em]">Production Year</label>
          <input 
            type="text"
            value={productionYear}
            onChange={(e) => setProductionYear(e.target.value)}
            placeholder="e.g. 2024"
            className="bg-black border border-white/10 p-3 text-white focus:outline-none focus:border-white/50 transition-all font-light"
          />
        </div>

        {/* 작품 크기 */}
        <div className="flex flex-col gap-2">
          <label className="text-stone-400 text-[10px] uppercase tracking-[0.2em]">Dimensions</label>
          <input 
            type="text"
            value={dimensions}
            onChange={(e) => setDimensions(e.target.value)}
            placeholder="e.g. 100x80cm"
            className="bg-black border border-white/10 p-3 text-white focus:outline-none focus:border-white/50 transition-all font-light"
          />
        </div>

        {/* 재료 (한 줄 차지) */}
        <div className="flex flex-col gap-2 md:col-span-2">
          <label className="text-stone-400 text-[10px] uppercase tracking-[0.2em]">Materials</label>
          <input 
            type="text"
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
            placeholder="e.g. Oil on canvas, Digital print, etc."
            className="bg-black border border-white/10 p-3 text-white focus:outline-none focus:border-white/50 transition-all font-light"
          />
        </div>
      </div>

      {/* 작품 설명 (Textarea) */}
      <div className="flex flex-col gap-2">
        <label className="text-stone-400 text-[10px] uppercase tracking-[0.2em]">Curator's Note</label>
        <textarea 
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Describe the aesthetic background of the artwork"
          rows={5}
          className="bg-black border border-white/10 p-4 text-white focus:outline-none focus:border-white/50 transition-all resize-none font-light leading-relaxed"
        />
      </div>

      {/* 파일 업로드 */}
      <div className="flex flex-col gap-2 border-2 border-dashed border-white/5 p-6 rounded-md hover:border-white/20 transition-all">
        <label className="text-stone-500 text-[10px] uppercase tracking-[0.2em] mb-2">Media Attachment</label>
        <input 
          type="file" 
          ref={fileInputRef}
          accept="image/*,video/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="text-stone-400 text-xs file:mr-6 file:py-2 file:px-6 file:border file:border-white/20 file:bg-transparent file:text-white file:text-[10px] file:uppercase hover:file:bg-white hover:file:text-black cursor-pointer transition-all"
        />
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className="w-full py-4 bg-white text-black font-bold text-xs tracking-[0.5em] hover:bg-stone-300 disabled:bg-stone-800 disabled:text-stone-500 transition-all duration-500"
      >
        {loading ? 'SYNCHRONIZING...' : 'SUBMIT TO ARCHIVE'}
      </button>
    </form>
  );
}