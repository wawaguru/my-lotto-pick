import React, { useState, useEffect, useRef } from "react";
import { useUserinit } from "./services/useUserInit";
import { showTossRewardAd, saveAdLog } from "./services/tossRewardAd";
import { SettingsMenu } from "./components/SettingsMenu";
import { getUnifiedUserId } from "./lib/toss";
import {saveUserLottoNumbers} from "./services/userService";

import { ClassicGame } from "./components/ClassicGame";
import { LiveMachine } from "./components/LiveMachine";

interface Ball {
  id: number;
  number: number;
  isOpened: boolean;
  style: React.CSSProperties;
}

interface DrumBall {
  number: number;
  delay: string;
  left: string;
  top: string;
}

export default function App() {
  const userIdFromHook = useUserinit();
  const [activeMode, setActiveMode] = useState<"game" | "machine">("machine");

  // 게임 핵심 공유 데이터 상태 변수
  const [balls, setBalls] = useState<Ball[]>([]);
  const [ballsInDrum, setBallsInDrum] = useState<DrumBall[]>([]);
  const [pickedNumbers, setPickedNumbers] = useState<number[]>([]);
  const [prediction, setPrediction] = useState<"HIGHER" | "LOWER" | null>(null);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [gameResult, setGameResult] = useState<{ status: "SUCCESS" | "FAILED"; reward: number } | null>(null);
  
  const [isAdWatched, setIsAdWatched] = useState<boolean>(false);
  const [isAdLoading, setIsAdLoading] = useState<boolean>(false); 
  const [isAdTriggerLoading, setIsAdTriggerLoading] = useState<boolean>(false);
  const [isMachineRolling, setIsMachineRolling] = useState<boolean>(false);

  const gameCountRef = useRef<number>(0);
  
  // 💡 [통합] 클래식이든 추첨기든 첫 번째 공이 뽑힌 후 6개 미만일 때 대소 예측 패널 가동
  const showPredictionPanel = pickedNumbers.length > 0 && pickedNumbers.length < 6 && !isGameOver && !isAdTriggerLoading;
  const latestBall = pickedNumbers.length > 0 ? pickedNumbers[pickedNumbers.length - 1] : null;

  const playSound = (src: string) => {
    const audio = new Audio(src);
    audio.play().catch((err) => console.warn("오디오 재생 실패:", err));
  };

  const getBallColorClass = (n: number) => {
    if (n <= 10) return "bg-gradient-to-br from-amber-300 via-yellow-400 to-yellow-600 border-yellow-300 text-black";
    if (n <= 20) return "bg-gradient-to-br from-blue-400 via-blue-500 to-blue-700 border-blue-300 text-white";
    if (n <= 30) return "bg-gradient-to-br from-rose-400 via-red-500 to-red-700 border-red-300 text-white";
    if (n <= 40) return "bg-gradient-to-br from-gray-300 via-gray-500 to-gray-700 border-gray-300 text-white";
    return "bg-gradient-to-br from-emerald-400 via-green-500 to-green-700 border-green-300 text-white";
  };

  const getBoardBallColorClass = (n: number) => {
    if (n <= 10) return "bg-gradient-to-br from-amber-300 via-yellow-400 to-yellow-500 border-yellow-200 text-black";
    if (n <= 20) return "bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 border-blue-200 text-white";
    if (n <= 30) return "bg-gradient-to-br from-rose-400 via-red-500 to-red-600 border-red-200 text-white";
    if (n <= 40) return "bg-gradient-to-br from-gray-200 via-gray-400 to-gray-600 border-gray-200 text-white";
    return "bg-gradient-to-br from-emerald-400 via-green-500 to-green-600 border-green-200 text-white";
  };

  // 판 데이터 마운트 초기 생성 로직
  const initGame = async (isAutoInit: boolean = false) => {
    setPickedNumbers([]);
    setPrediction(null);
    setIsGameOver(false);
    setGameResult(null);
    setIsAdWatched(false);
    setIsAdLoading(false);
    setIsAdTriggerLoading(false);
    setIsMachineRolling(false);

    if (!isAutoInit) {
      gameCountRef.current += 1;
      const currentCount = gameCountRef.current;

      if (currentCount >= 2) {
        const adProbability = 30 + (currentCount * 10);
        const rollDice = Math.random() * 100;

        if (rollDice < adProbability) {
          try {
            setIsAdTriggerLoading(true);
            const validUserId = await getUnifiedUserId();
            if (!validUserId) {
              setIsAdTriggerLoading(false);
            } else {
              await showTossRewardAd({ userId: validUserId, loginAt: new Date().toISOString() });
            }
          } catch (err) {
            console.error(err);
          } finally {
            setIsAdTriggerLoading(false);
          }
        }
      }
    }

    // 클래식 보드 공 일시에 복원 주입
    const initialNumbers = Array.from({ length: 45 }, (_, i) => i + 1);
    const shuffled = initialNumbers.sort(() => Math.random() - 0.5);
    const newBalls: Ball[] = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 9; c++) {
        const idx = r * 9 + c;
        if (idx >= 45) break;
        newBalls.push({
          id: idx,
          number: shuffled[idx],
          isOpened: false,
          style: {
            position: "absolute",
            top: `${(r / 5) * 82 + Math.random() * 4 + 6}%`,
            left: `${(c / 9) * 86 + Math.random() * 3 + 4}%`,
            transform: `rotate(${Math.floor(Math.random() * 40) - 20}deg)`,
          },
        });
      }
    }
    setBalls(newBalls);

    // 드럼 공 데이터 복원 주입
    const drumBalls: DrumBall[] = Array.from({ length: 45 }, (_, i) => ({
      number: i + 1,
      delay: `${(Math.random() * 0.4).toFixed(2)}s`,
      left: `${Math.floor(Math.random() * 66) + 12}%`,
      top: `${Math.floor(Math.random() * 52) + 24}%`,
    }));
    setBallsInDrum(drumBalls);
  };

  // 💡 [중요 버그 수정] activeMode를 의존성 배열에서 제외하여, 탭 스위칭 시 공이 증발하는 현상을 차단함
  useEffect(() => {
    initGame(true);
  }, [userIdFromHook]);

  const switchMode = (mode: "game" | "machine") => {
    if (isMachineRolling || isAdTriggerLoading) return;
    playSound("/bubble_pop.mp3");
    setActiveMode(mode);
    initGame(true); // true를 전달하여 초기화 로직 수행
  };

  // 클래식 모드 전용 터치 클릭 이벤트 핸들러
  const handleBallClick = (clickedBall: Ball) => {
    if (isGameOver || clickedBall.isOpened || isAdTriggerLoading) return;
    if (pickedNumbers.length > 0 && !prediction) {
      alert("다음 숫자의 [큰 수 / 작은 수] 예측을 먼저 선택해주세요!");
      return;
    }

    const nextNumbers = [...pickedNumbers, clickedBall.number];
    const currentStep = nextNumbers.length;
    const previousNumber = pickedNumbers[pickedNumbers.length - 1];

    setBalls((prev) => prev.map((b) => (b.id === clickedBall.id ? { ...b, isOpened: true } : b)));
    setPickedNumbers(nextNumbers);

    if (currentStep === 1) playSound("/bubble_pop.mp3");

    if (currentStep > 1 && prediction) {
      const isCorrect =
        (prediction === "HIGHER" && clickedBall.number > previousNumber) ||
        (prediction === "LOWER" && clickedBall.number < previousNumber);

      if (!isCorrect) {
        playSound("/break1.mp3");
        setIsGameOver(true);
        setGameResult({ status: "FAILED", reward: 4 + (currentStep - 2) });
        return;
      }
      if (currentStep < 6) playSound("/success1.mp3");
    }

    if (currentStep === 6) {
      playSound("/success6.mp3");
      setIsGameOver(true);
      setGameResult({ status: "SUCCESS", reward: Math.max(...nextNumbers) });
      return;
    }
    setPrediction(null);
  };

  // 🔮 라이브 추첨기 예측 기반 기계 작동 제어 핸들러
  const drawNextMachineBall = () => {
    if (isGameOver || isAdTriggerLoading || isMachineRolling || ballsInDrum.length === 0) return;

    // 💡 첫 번째 공 이후에 대소 예측 선택을 안 했다면 가동 거부 경고
    if (pickedNumbers.length > 0 && !prediction) {
      alert("다음 추첨 공의 [큰 수 / 작은 수] 예측을 우측에서 먼저 선택해주세요!");
      return;
    }

    setIsMachineRolling(true);
    playSound("/spin.mp3");

    // 💡 회전 배출 지연 시간을 2.5초(2500ms)로 대폭 연장하여 로또 기계 특유의 긴장감 부여
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * ballsInDrum.length);
      const targetBall = ballsInDrum[randomIndex];
      const nextNumbers = [...pickedNumbers, targetBall.number];
      const currentStep = nextNumbers.length;
      const previousNumber = pickedNumbers[pickedNumbers.length - 1];

      // 드럼통 내부 리스트에서 추첨된 공 제거 및 결과 주입
      setBallsInDrum((prev) => prev.filter((b) => b.number !== targetBall.number));
      // 클래식 보드판에도 똑같이 열린 상태로 연동되도록 동기화 처리
      setBalls((prev) => prev.map((b) => b.number === targetBall.number ? { ...b, isOpened: true } : b));
      setPickedNumbers(nextNumbers);
      setIsMachineRolling(false);

      // 두 번째 공부터 예측 성공 여부 대조 판정 수행
      if (currentStep > 1 && prediction) {
        const isCorrect =
          (prediction === "HIGHER" && targetBall.number > previousNumber) ||
          (prediction === "LOWER" && targetBall.number < previousNumber);

        if (!isCorrect) {
          playSound("/break1.mp3");
          setIsGameOver(true);
          setGameResult({ status: "FAILED", reward: 4 + (currentStep - 2) });
          return;
        }
      }

      // 최종 6개 안착 성공 판정
      if (currentStep === 6) {
        playSound("/success6.mp3");
        setIsGameOver(true);
        setGameResult({ status: "SUCCESS", reward: Math.max(...nextNumbers) });
      } else {
        playSound("/success1.mp3");
      }

      setPrediction(null);
    }, 2500);
  };

  const handleRewardClick = async () => {
    if (isAdWatched || !gameResult) return;
    try {
      setIsAdLoading(true);
      const validUserId = await getUnifiedUserId();
      if (!validUserId) {
        alert("유저 식별 정보를 받아오지 못했습니다.");
        setIsAdLoading(false);
        return;
      }
      const adStartTime = new Date();
      const adParams = { userId: validUserId, loginAt: new Date().toISOString() };
      const adResult = await showTossRewardAd(adParams);

      if (!adResult || !adResult.rewarded) {
        alert("광고 시청이 완료되지 않았습니다.");
        setIsAdLoading(false);
        return;
      }

      if (gameResult.reward - 2 > 0) {
        await saveAdLog(adParams, adStartTime, new Date(), gameResult.reward - 2);
      }
      setIsAdWatched(true);
      alert(`총 ${gameResult.reward}포인트가 성공적으로 적립되었습니다! 💰`);
    } catch (err: any) {
      alert("보상 처리 중 오류가 발생했습니다.");
    } finally {
      setIsAdLoading(false);
    }
  };

// 2. 수정된 번호 저장 핸들러
const handleSaveNumbers = async () => {
  try {
    const validUserId = await getUnifiedUserId();
    if (!validUserId) {
      alert("로그인이 필요합니다.");
      return;
    }

    // 서비스 파일의 함수 호출
    const result = await saveUserLottoNumbers(validUserId, pickedNumbers);

    if (!result.success) {
      throw new Error(result.error);
    }
    
    alert("🎉 행운 번호가 성공적으로 저장되었습니다! 우상단 설정에서 조회할 수 있습니다.");
  } catch (err) {
    console.error("저장 오류:", err);
    alert("저장 중 오류가 발생했습니다.");
  }
};

  return (
    <div className="w-full h-screen bg-[#1e1135] flex items-center justify-center font-sans select-none">
      <main className="w-full max-w-[420px] h-full max-h-[850px] sm:h-[92dvh] sm:rounded-3xl bg-gradient-to-br from-[#2D1B4E] via-[#6B21A8] to-[#E91E63] p-4 text-white flex flex-col justify-between overflow-hidden shadow-2xl border border-white/10 relative">
        
        <SettingsMenu />

        {/* 상단 탭 스위처 바 */}
        <div className="absolute top-5 left-5 z-[60] flex bg-black/40 p-1 rounded-xl border border-white/10 backdrop-blur-md">
          <button onClick={() => switchMode("machine")} className={`px-2.5 py-1 text-[10px] font-black rounded-lg transition-all ${activeMode === "machine" ? "bg-amber-500 text-black shadow-md" : "text-white/60"}`}>
            🔮 라이브 추첨기
          </button>
          <button onClick={() => switchMode("game")} className={`px-2.5 py-1 text-[10px] font-black rounded-lg transition-all ${activeMode === "game" ? "bg-pink-500 text-white shadow-md" : "text-white/60"}`}>
            🎮 클래식 게임
          </button>
        </div>

        <div className="flex flex-col h-full justify-between gap-3 mt-10">
          <header className="text-center pt-1 shrink-0">
            <h1 className="text-xl font-extrabold text-white tracking-tight px-10">
              {activeMode === "game" ? "🎰 내가 뽑는 로또 번호" : "🔮 라이브 로또 추첨기"}
            </h1>
            <p className="text-[11px] text-white/70 mt-0.5">
              {activeMode === "game" ? "보드판의 공을 직접 선택해 대소 예측을 이어가세요!" : "두번째 볼부터 예측을 선택한 뒤, 추첨 하기 버튼을 누르세요!"}
            </p>
          </header>

          {/* 중앙 전광판 스코어 보드 */}
          <section className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-3 shadow-xl flex flex-col gap-2 shrink-0">
            <div className="text-xs font-bold text-pink-200 text-center">추첨된 행운의 숫자 ({pickedNumbers.length} / 6)</div>
            <div className="flex gap-2 justify-center min-h-[38px] items-center">
              {pickedNumbers.map((num, idx) => (
                <div key={`picked-${idx}`} className={`w-9 h-9 rounded-full border flex items-center justify-center font-extrabold text-sm shadow-md animate-bounce ${getBallColorClass(num)}`}>
                  {num}
                </div>
              ))}
              {pickedNumbers.length === 0 && (
                <span className="text-white/50 text-[11px] animate-pulse">
                  {activeMode === "game" ? "첫 번째 로또 볼을 터치해 시작하세요!" : "아래 추첨하기 버튼을 누르세요!"}
                </span>
              )}
            </div>

            {isGameOver && gameResult && (
              <div className="mt-1 border-t border-white/10 pt-3 flex items-center justify-between animate-scale-up">
                {gameResult.status === "SUCCESS" ? (
                  <>
                    <div className="flex-1 text-center pr-2">
                      <span className="text-xs font-black text-yellow-300 animate-pulse">🎉 달성 완료! 우측 버튼 클릭시 적립!</span>
                    </div>
                    <button onClick={handleRewardClick} disabled={isAdWatched || isAdLoading} className={`px-3 py-2 rounded-xl border font-black text-xs shadow-md transition-all shrink-0 active:scale-95 ${isAdWatched || isAdLoading ? "bg-white/10 text-white/40" : "bg-gradient-to-r from-amber-400 to-orange-500 border-amber-300 text-white"}`}>
                      {isAdWatched ? "✓ 적립 완료" : isAdLoading ? "⏳ 확인 중..." : `${gameResult.reward}P 받기`}
                    </button>
                  </>
                ) : (
                  <div className="w-full text-center py-0.5">
                    <span className="text-xs font-black text-pink-300">💫 예측 실패! 아래 다시 시작 버튼으로 다시 플레이할 수 있어요.</span>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 메인 뷰포트 영역 하위 마운트 분기점 */}
          <section className="flex-1 flex gap-2 items-stretch justify-center min-h-0 relative py-1">
            {activeMode === "game" ? (
              <ClassicGame
                balls={balls}
                isGameOver={isGameOver}
                isAdTriggerLoading={isAdTriggerLoading}
                showPredictionPanel={showPredictionPanel}
                prediction={prediction}
                setPrediction={setPrediction}
                handleBallClick={handleBallClick}
                getBoardBallColorClass={getBoardBallColorClass}
              />
            ) : (
              <LiveMachine
                ballsInDrum={ballsInDrum}
                isMachineRolling={isMachineRolling}
                getBallColorClass={getBallColorClass}
                latestBall={latestBall}
                showPredictionPanel={showPredictionPanel}
                prediction={prediction}
                setPrediction={setPrediction}
              />
            )}
          </section>

          {/* 최하단 컨트롤 바 */}
          <footer className="pb-2 pt-1 flex flex-col gap-2 shrink-0">
            {activeMode === "machine" && !isGameOver && pickedNumbers.length < 6 && (
              <button
                onClick={drawNextMachineBall}
                disabled={isMachineRolling || isAdTriggerLoading}
                className={`w-full py-3.5 rounded-xl font-black text-sm tracking-wider shadow-lg transition-transform active:scale-95 ${isMachineRolling ? "bg-purple-800 text-purple-400" : "bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 text-white hover:brightness-110"}`}
              >
                {isMachineRolling ? "⚡ 기계 내부 공 격렬히 믹싱 중..." : "🔮 추첨 하기"}
              </button>
            )}

            <div className="flex gap-2 w-full">
              {pickedNumbers.length > 0 && (
                <button onClick={() => initGame(false)} disabled={isMachineRolling || isAdTriggerLoading} className="flex-1 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 py-3 text-center text-xs font-bold shadow-md active:scale-95 transition-transform">
                  🔄 다시 시작
                </button>
              )}
<button 
  onClick={handleSaveNumbers} 
  disabled={pickedNumbers.length < 6}
  className={`flex-1 rounded-xl border border-white/30 bg-white/10 py-3 text-center text-xs font-semibold transition-transform active:scale-95 hover:bg-white/20 ${pickedNumbers.length < 6 ? "opacity-50" : ""}`}
>
  💾 번호 저장
</button>
            </div>
          </footer>
        </div>

        {isAdTriggerLoading && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-[100] flex flex-col items-center justify-center animate-fade-in">
            <div className="w-10 h-10 border-4 border-white/20 border-t-pink-500 rounded-full animate-spin mb-3"></div>
            <p className="text-xs font-bold text-white/90">다음 행운 게임 준비 중...</p>
          </div>
        )}
      </main>
    </div>
  );
}