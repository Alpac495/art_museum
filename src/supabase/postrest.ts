import { PostgrestClient } from '@supabase/postgrest-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const postgrest = new PostgrestClient(`${supabaseUrl}/rest/v1`, {
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
    },
  });

  export const initialGalleryPromise = postgrest
  .from('posts')
  .select('*')
  .order('index_num', { ascending: true })
  .range(0, 5);