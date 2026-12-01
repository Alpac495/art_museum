export interface Post {
    id: string;
    created_at: string;
    title: string;
    artist_name: string;     
    production_year: string; 
    materials: string;       
    dimensions: string;      
    content: string;         
    file_url: string;
    file_type: 'image' | 'video';
    index_num: number;
  }

  export type Message = { role: "user" | "assistant"; content: string };

  declare global {
    interface Window {
      __INITIAL_DATA__?: Post[]; 
    }
  }