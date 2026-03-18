export interface Post {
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

  declare global {
    interface Window {
      __INITIAL_DATA__?: Post[]; // 또는 Post[] 타입을 정의하셨다면 any 대신 Post[]를 넣으세요.
    }
  }