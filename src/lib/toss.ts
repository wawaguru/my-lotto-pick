/**
 * [비게임용] 토스 익명 키(Hash)를 가져오는 함수
 */
export const getUnifiedUserId = async (): Promise<string> => {
  if (typeof window === 'undefined') return '';

  const ua = navigator.userAgent;
  const isToss = /Toss|TOSSSV/i.test(ua);
  
  if (!isToss) {
    // 일반 브라우저(PC/모바일) 환경: 저장된 ID 확인 또는 생성
    const STORAGE_KEY = 'v_device_id'; // 로컬 스토리지 키 이름
    let deviceId = localStorage.getItem(STORAGE_KEY);

    if (!deviceId) {
      // 저장된 ID가 없으면 새로 생성 (무작위 문자열 + 시간축)
      deviceId = `dev-${crypto.randomUUID()}-${Date.now()}`;
      localStorage.setItem(STORAGE_KEY, deviceId);
    }

    return deviceId;
  }

  try {
    // 동적 임포트
    const sdk = await import('@apps-in-toss/web-framework');
    
    // result를 any로 받아 타입 에러를 방지합니다.
    const result: any = await sdk.getAnonymousKey();
    
    // 옵셔널 체이닝으로 안전하게 접근
    if (result?.type === 'HASH' && result?.hash) {
      return result.hash;
    }
    
    if (typeof result === 'string') {
      console.error("토스 브릿지 응답 에러:", result);
    }
  } catch (err: any) {
    console.warn("getAnonymousKey 실행 스킵:", err.message);
  }

  return '';
};