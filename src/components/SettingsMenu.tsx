import { useState, useEffect } from 'react';
import { getUserTotalPoints, getUserLottoHistory } from '../services/userService';
import { getUnifiedUserId } from "../lib/toss";

export function SettingsMenu() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [userPoint, setUserPoint] = useState<number>(0);
  const [history, setHistory] = useState<any[]>([]); // 기록 상태 추가
  const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');

  useEffect(() => {
    if (isSettingsOpen) {
      const loadData = async () => {
        const userId = await getUnifiedUserId();
        if (userId) {
          const points = await getUserTotalPoints(userId);
          setUserPoint(points);
          const logs = await getUserLottoHistory(userId);
          setHistory(logs);
        }
      };
      loadData();
    }
  }, [isSettingsOpen]);

  return (
    <>
      <button onClick={() => setIsSettingsOpen(true)} className="absolute top-5 right-5 z-[60] flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white">⚙️</button>

      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#1A1A2E] border border-white/10 rounded-3xl shadow-2xl overflow-hidden text-white">
            {/* 탭 헤더 */}
            <div className="flex border-b border-white/10">
              <button onClick={() => setActiveTab('info')} className={`flex-1 p-4 font-bold ${activeTab === 'info' ? 'bg-white/10' : ''}`}>정보</button>
              <button onClick={() => setActiveTab('history')} className={`flex-1 p-4 font-bold ${activeTab === 'history' ? 'bg-white/10' : ''}`}>내 로또번호</button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {activeTab === 'info' ? (
                <div className="space-y-6">
                  <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 p-5 rounded-2xl border border-white/5 text-center">
                    <p className="text-[10px] font-bold text-pink-300 uppercase">My Points</p>
                    <span className="text-3xl font-black text-yellow-400">{userPoint.toLocaleString()}P</span>
                  </div>
                  <button onClick={() => window.open('https://wawaguru.github.io/mylottopick/policy.html', '_blank')} className="w-full py-4 bg-white/5 border border-white/10 rounded-xl text-sm font-bold">이용약관</button>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.length === 0 ? <p className="text-center text-white/40">저장된 번호가 없습니다.</p> : history.map((item, i) => (
                    <div key={i} className="bg-white/5 p-3 rounded-xl border border-white/10 text-xs flex justify-between items-center">
                      <span>{item.numbers.join(', ')}</span>
                      <span className="text-white/40">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button onClick={() => setIsSettingsOpen(false)} className="w-full p-4 bg-white/5 text-xs text-white/50 border-t border-white/10">닫기</button>
          </div>
        </div>
      )}
    </>
  );
}