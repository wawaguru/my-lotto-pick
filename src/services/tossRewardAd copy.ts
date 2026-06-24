import { loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';
import { supabase } from '../lib/supabase';

// adGroupId를 제거하고 유저 식별용 정보만 남겼습니다.
interface AdParams {
  userId: string;
  loginAt: string;
}

/**
 * DB에 로그를 기록하는 함수
 * @param reward_points - 성공 시 2, 실패 시 0
 */
export const saveAdLog = async (params: AdParams, startAt: Date, endAt: Date, points: number = 0) => {
  try {
    const { error } = await supabase
      .from('lotto_usage_logs')
      .insert([
        {
          user_id: params.userId,
          login_at: params.loginAt,
          ad_start_at: startAt.toISOString(),
          ad_end_at: endAt.toISOString(),
          reward_points: points,
        }
      ]);

    if (error) {
      throw error;
    }
    console.log(`✅ DB 로그 기록 완료 (${points > 0 ? '보상 획득' : '보상 미획득'})`);
  } catch (error) {
    console.error("DB 로그 기록 중 오류 발생:", error);
    throw error;
  }
};

/**
 * 토스 전체 화면 보상형 광고를 호출합니다.
 * 광고 그룹 ID는 환경 변수(VITE_TOSS_REWARD_AD_GROUP_ID)에서 자동으로 주입됩니다.
 */
// 🌟 [추가] 광고가 현재 처리 중인지 기억하는 전역 플래그 변수 (차단막)
let isAdProcessing = false;

export const showTossRewardAd = async (params: AdParams): Promise<{ rewarded: boolean }> => {
  // 1. 토스 인앱 환경 검증 및 환경 변수 방어 코드
  if (typeof window === 'undefined' || !/Toss|TOSSSV/i.test(navigator.userAgent)) {
    return { rewarded: false };
  }

  // 🌟 [추가] 이미 광고가 켜지는 중이거나 로딩 중이라면 함수 실행을 강제로 종료 (연타 방어)
  if (isAdProcessing) {
    console.warn("⚠️ 광고가 이미 요청 중이므로 중복 실행을 차단합니다.");
    return { rewarded: false };
  }

  // Vite 환경 변수에서 광고 그룹 ID 로드
  const adGroupId = import.meta.env.VITE_TOSS_REWARD_AD_GROUP_ID;

  if (!adGroupId) {
    console.error("❌ VITE_TOSS_REWARD_AD_GROUP_ID 환경 변수가 설정되지 않았습니다.");
    return { rewarded: false };
  }

  // 🌟 [추가] 검증을 모두 통과하고 실제 광고 API 호출을 시작하므로 락(Lock)을 켭니다.
  isAdProcessing = true;

  return new Promise((resolve) => {
    let hasEarnedReward = false;
    let adStartTime: Date | null = null;
    
    loadFullScreenAd({
      options: { adGroupId },
      onEvent: (event: any) => {
        if (event.type === 'loaded') {
          // 광고가 로드되어 화면에 보여주기 직전 시간 기록
          adStartTime = new Date();

          showFullScreenAd({
            options: { adGroupId },
            onEvent: (showEvent: any) => {
              // 보상 획득 이벤트 발생 시 플래그 변경
              if (showEvent.type === 'userEarnedReward') {
                hasEarnedReward = true;
              }
              
              // 광고가 닫히는 시점(성공/실패 공통)에 로그 기록 및 리졸브
              if (showEvent.type === 'dismissed') {
                const adEndTime = new Date();
                const startTime = adStartTime || new Date();
                
                // 성공 시 4점, 실패 시 0점
                const points = hasEarnedReward ? 2 : 0;
                
                saveAdLog(params, startTime, adEndTime, points);
                
                // 🌟 [추가] 광고가 무사히 종료되었으므로 다른 화면이나 다음 터치를 위해 락을 해제합니다.
                isAdProcessing = false;
                resolve({ rewarded: hasEarnedReward }); 
              }
            },
            onError: (error: any) => {
              console.error("광고 표시 에러:", error);
              if (adStartTime) {
                saveAdLog(params, adStartTime, new Date(), 0);
              }
              
              // 🌟 [추가] 표시 단계에서 에러가 발생했으므로 락을 해제합니다.
              isAdProcessing = false;
              resolve({ rewarded: false });
            },
          });
        }
      },
      onError: (error: any) => {
        console.error("광고 로드 에러:", error);
        
        // 🌟 [추가] 로드 단계에서 에러가 발생해 광고가 켜지지 못했으므로 락을 해제합니다.
        isAdProcessing = false;
        resolve({ rewarded: false });
      },
    });
  });
};