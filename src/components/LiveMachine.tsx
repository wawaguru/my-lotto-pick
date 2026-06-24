interface DrumBall {
  number: number;
  delay: string;
  left: string;
  top: string;
}

interface LiveMachineProps {
  ballsInDrum: DrumBall[];
  isMachineRolling: boolean;
  getBallColorClass: (n: number) => string;
  latestBall: number | null;
  // 대소 예측용 프로프 추가
  showPredictionPanel: boolean;
  prediction: "HIGHER" | "LOWER" | null;
  setPrediction: (pred: "HIGHER" | "LOWER") => void;
}

export function LiveMachine({
  ballsInDrum,
  isMachineRolling,
  getBallColorClass,
  latestBall,
  showPredictionPanel,
  prediction,
  setPrediction,
}: LiveMachineProps) {
  return (
    <>
      <div className="flex-1 flex flex-col items-center justify-center gap-2 animate-fade-in">
        {/* 로또 메인 기계 드럼 몸체 */}
        <div className="w-full bg-black/30 backdrop-blur-sm rounded-full aspect-square max-w-[230px] border-4 border-white/20 shadow-[inset_0_0_20px_rgba(0,0,0,0.6)] relative overflow-hidden flex items-center justify-center">
          
          {/* 회전 중심축 데코 */}
          <div className="absolute w-10 h-10 bg-white/10 rounded-full border border-white/20 z-10 flex items-center justify-center">
            <div className={`w-2.5 h-2.5 bg-amber-400 rounded-full ${isMachineRolling ? "animate-ping" : ""}`}></div>
          </div>

          {/* 하단 투명 배출 게이트 */}
          <div className="absolute bottom-0 w-12 h-10 bg-gradient-to-t from-black/60 to-transparent border-x border-white/15"></div>

          {/* 드럼 내부 공들 */}
          <div className="absolute inset-4 rounded-full overflow-hidden">
            {ballsInDrum.map((ball) => (
              <div
                key={`drum-ball-${ball.number}`}
                style={{
                  position: "absolute",
                  left: ball.left,
                  top: ball.top,
                  animationDelay: ball.delay,
                }}
                className={`w-5 h-5 rounded-full border text-[8px] font-black flex items-center justify-center shadow-sm ${getBallColorClass(ball.number)} ${
                  isMachineRolling ? "animate-spin-random" : ""
                }`}
              >
                {ball.number}
              </div>
            ))}
          </div>
        </div>

        {/* 원 아래 탈출구 / 대기 홀 영역 */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="w-8 h-2 bg-gradient-to-r from-white/10 via-white/20 to-white/10 border-x border-white/20"></div>
          <div className="w-14 h-14 rounded-full bg-gradient-to-b from-black/80 to-black/40 border-2 border-white/10 flex items-center justify-center shadow-[inset_0_4px_10px_rgba(0,0,0,0.9)] relative">
            <div className="absolute -top-3.5 text-[8px] font-bold text-amber-300/60 tracking-wider">EXIT</div>

            {latestBall ? (
              <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-black text-sm shadow-2xl animate-scale-up ${getBallColorClass(latestBall)}`}>
                {latestBall
              }</div>
            ) : (
              <div className="w-5 h-5 rounded-full bg-black/60 border border-white/5 shadow-inner animate-pulse"></div>
            )}
          </div>
        </div>
      </div>

      {/* 💡 라이브 추첨기 우측에도 대소 예측 판넬 배치 */}
      {showPredictionPanel && (
        <div className="w-14 flex flex-col gap-2 p-1.5 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 shadow-xl animate-fade-in shrink-0 justify-center self-center h-[180px]">
          <div className="text-[9px] text-center text-white/70 font-bold leading-tight">Next</div>
          <button
            onClick={() => setPrediction("HIGHER")}
            className={`w-full py-3 rounded-lg text-[10px] font-black transition-all border flex flex-col items-center justify-center gap-0.5 ${
              prediction === "HIGHER" ? "bg-pink-500 border-pink-400 text-white shadow-lg scale-105" : "bg-white/10 border-white/20 text-pink-300 hover:bg-white/15"
            }`}
          >
            <span className="text-xs leading-none">▲</span>
            <span>큰 수</span>
          </button>
          <button
            onClick={() => setPrediction("LOWER")}
            className={`w-full py-3 rounded-lg text-[10px] font-black transition-all border flex flex-col items-center justify-center gap-0.5 ${
              prediction === "LOWER" ? "bg-blue-500 border-blue-400 text-white shadow-lg scale-105" : "bg-white/10 border-white/20 text-blue-300 hover:bg-white/15"
            }`}
          >
            <span className="text-xs leading-none">▼</span>
            <span>작은 수</span>
          </button>
        </div>
      )}

      <style>{`
        @keyframes spin-random {
          0% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(16px, -20px) rotate(90deg); }
          50% { transform: translate(-20px, 12px) rotate(180deg); }
          75% { transform: translate(12px, 16px) rotate(270deg); }
          100% { transform: translate(0, 0) rotate(360deg); }
        }
        .animate-spin-random {
          animation: spin-random 0.4s infinite linear;
        }
      `}</style>
    </>
  );
}