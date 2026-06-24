import { createClient } from '@supabase/supabase-js';

// 1. 환경 변수에서 URL과 Key를 가져옵니다.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 2. 환경 변수가 없을 경우 에러를 미리 방지합니다.
if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase URL 또는 Anon Key가 설정되지 않았습니다. .env 파일을 확인해주세요.");
}

// 3. Supabase 클라이언트 생성 및 내보내기
export const supabase = createClient(supabaseUrl, supabaseAnonKey);