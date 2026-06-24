import { useState, useEffect } from 'react';
import { getUserTotalPoints } from '../services/userService';
import { getUnifiedUserId } from "../lib/toss";

export function SettingsMenu() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [userPoint, setUserPoint] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  // 1. 컴포넌트가 열릴 때 DB에서 포인트를 가져옵니다.
  useEffect(() => {
    const loadPoints = async () => {
      setLoading(true);
      const userId = await getUnifiedUserId(); // 비동기로 통합 ID 가져오기
      
      if (userId) {
        const points = await getUserTotalPoints(userId);
        setUserPoint(points);
      }
      setLoading(false);
    };

    // 설정 메뉴가 열려 있을 때만 데이터를 새로고침하고 싶다면 
    // 의존성 배열에 isSettingsOpen을 넣을 수도 있습니다.
    if (isSettingsOpen) {
      loadPoints();
    }
  }, [isSettingsOpen]);

  // 환급 요청 핸들러
  const handleRefundRequest = () => {
    if (userPoint < 10000) {
      alert("환급은 10,000포인트부터 가능합니다.");
      return;
    }
    const confirmRefund = confirm(`${userPoint.toLocaleString()} 포인트를 환급 요청하시겠습니까?`);
    if (confirmRefund) {
      // 여기에 환급 로직(API 호출 등)을 구현하세요.
      alert("환급 요청이 접수되었습니다. (영업일 기준 1~5일 소요)");
      setIsSettingsOpen(false);
    }
  }

  return (
    <>
      {/* ⚙️ 우상단 설정 버튼 */}
      <button
        onClick={() => setIsSettingsOpen(true)}
        className="absolute top-5 right-5 z-[60] flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20 active:scale-90 transition-all shadow-lg text-white"
      >
        <span className="text-xl">⚙️</span>
      </button>

      {/* 📱 설정 모달 */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="w-full max-w-xs bg-[#1A1A2E] border border-white/10 rounded-3xl shadow-2xl overflow-hidden text-white animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h2 className="font-bold text-lg text-white">설정 및 포인트</h2>
              <button onClick={() => setIsSettingsOpen(false)} className="text-2xl p-2">×</button>
            </div>

            <div className="p-6 space-y-6">
              {/* 포인트 조회 섹션 */}
              <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 p-5 rounded-2xl border border-white/5">
                <p className="text-[10px] font-bold text-pink-300 uppercase tracking-widest mb-1">My Points</p>
                <div className="flex items-baseline gap-1 justify-center">
                  <span className="text-3xl font-black text-yellow-400">{userPoint.toLocaleString()}</span>
                  <span className="text-sm font-medium text-white/60">P</span>
                </div>
              </div>

              {/* 액션 버튼 */}
              <div className="space-y-3">
                {/*
                <button
                  onClick={handleRefundRequest}
                  className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-3"
                >
                  <span>💸</span> 토스포인트 환급 요청
                </button>*/}
                
<button
  onClick={() => window.open('https://wawaguru.github.io/mylottopick/policy.html', '_blank')}
  className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-3"
>
  이용약관 및 개인정보 처리방침
</button>
              </div>
              
            </div>

            <button
              onClick={() => setIsSettingsOpen(false)}
              className="w-full p-5 bg-white/5 text-white/40 text-xs font-medium hover:text-white transition-colors border-t border-white/5"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </>
  );
}