import { supabase } from '../lib/supabase';

/**
 * 유저의 현재 포인트를 가져오는 함수
 */
export const getUserTotalPoints = async (userId: string): Promise<number> => {
  try {
    const { data, error } = await supabase
      .from('lotto_users')
      .select('total_points')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('포인트 조회 중 오류:', error.message);
      return 0;
    }

    return data?.total_points ?? 0;
  } catch (err) {
    console.error('포인트 조회 실패:', err);
    return 0;
  }
};

/**
 * 로또 번호 저장 함수
 */
export const saveUserLottoNumbers = async (userId: string, numbers: number[]): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase
      .from('lotto_user_numbers')
      .insert([{ user_id: userId, numbers: numbers }]);

    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.error('번호 저장 실패:', err.message);
    return { success: false, error: err.message };
  }
};

export const getUserLottoHistory = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('lotto_user_numbers')
      .select('numbers, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }); // 생성일 역순

    if (error) throw error;
    return data || [];
  } catch (err: any) {
    console.error('기록 조회 실패:', err.message);
    return [];
  }
};