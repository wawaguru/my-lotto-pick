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

/**
 * 토스 전체 화면 보상형 광고를 호출합니다.
 * PC 브라우저 환경일 경우 자동으로 시뮬레이션 래퍼가 가동되어 유연한 디버깅을 지원합니다.
 */
export const showTossRewardAd = async (params: AdParams): Promise<{ rewarded: boolean }> => {
  const adPoint = 2;
  if (isAdProcessing) {
    console.warn("⚠️ 광고가 이미 요청 중이므로 중복 실행을 차단합니다.");
    return { rewarded: false };
  }

  const isServer = typeof window === 'undefined';
  const isTossInApp = !isServer && /Toss|TOSSSV/i.test(navigator.userAgent);

  // 📺 [PC 환경 감지] 토스 인앱이 아닐 경우 테스트용 시뮬레이터로 안전 우회 작동
  if (!isTossInApp) {
    console.log("📺 [PC 테스트 개발환경] 0.8초 후 보상 획득 시뮬레이션을 시작합니다...");
    isAdProcessing = true;
    
    return new Promise((resolve) => {
      setTimeout(async () => {
        const adStartTime = new Date();
        const adEndTime = new Date();
        
        try {
          // PC 테스트 환경에서도 로그 히스토리가 쌓이도록 연동
          await saveAdLog(params, adStartTime, adEndTime, adPoint);
          isAdProcessing = false;
          resolve({ rewarded: true }); // 성공 반환
        } catch (err) {
          isAdProcessing = false;
          resolve({ rewarded: false });
        }
      }, 800);
    });
  }

  // 📱 [실제 토스 인앱 브라우저 환경] 원래 규격 기능 작동
  const adGroupId = import.meta.env.VITE_TOSS_REWARD_AD_GROUP_ID;
  if (!adGroupId) {
    console.error("❌ VITE_TOSS_REWARD_AD_GROUP_ID 환경 변수가 설정되지 않았습니다.");
    return { rewarded: false };
  }

  isAdProcessing = true;

  return new Promise((resolve) => {
    let hasEarnedReward = false;
    let adStartTime: Date | null = null;
    
    loadFullScreenAd({
      options: { adGroupId },
      onEvent: (event: any) => {
        if (event.type === 'loaded') {
          adStartTime = new Date();

          showFullScreenAd({
            options: { adGroupId },
            onEvent: (showEvent: any) => {
              if (showEvent.type === 'userEarnedReward') {
                hasEarnedReward = true;
              }
              
              if (showEvent.type === 'dismissed') {
                const adEndTime = new Date();
                const startTime = adStartTime || new Date();
                const points = hasEarnedReward ? adPoint : 0;
                
                saveAdLog(params, startTime, adEndTime, points);
                isAdProcessing = false;
                resolve({ rewarded: hasEarnedReward }); 
              }
            },
            onError: (error: any) => {
              console.error("광고 표시 에러:", error);
              if (adStartTime) saveAdLog(params, adStartTime, new Date(), 0);
              isAdProcessing = false;
              resolve({ rewarded: false });
            },
          });
        }
      },
      onError: (error: any) => {
        console.error("광고 로드 에러:", error);
        isAdProcessing = false;
        resolve({ rewarded: false });
      },
    });
  });
};