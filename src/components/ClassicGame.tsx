import React from "react";

interface Ball {
  id: number;
  number: number;
  isOpened: boolean;
  style: React.CSSProperties;
}

interface ClassicGameProps {
  balls: Ball[];
  isGameOver: boolean;
  isAdTriggerLoading: boolean;
  showPredictionPanel: boolean;
  prediction: "HIGHER" | "LOWER" | null;
  setPrediction: (pred: "HIGHER" | "LOWER") => void;
  handleBallClick: (ball: Ball) => void;
  getBoardBallColorClass: (n: number) => string;
}

export function ClassicGame({
  balls,
  isGameOver,
  isAdTriggerLoading,
  showPredictionPanel,
  prediction,
  setPrediction,
  handleBallClick,
  getBoardBallColorClass,
}: ClassicGameProps) {
  return (
    <>
      <div className="flex-1 bg-black/20 backdrop-blur-sm rounded-2xl border border-white/10 shadow-inner relative overflow-hidden h-full">
        {balls.map((ball) => (
          <button
            key={ball.id}
            disabled={isGameOver || ball.isOpened || isAdTriggerLoading}
            onClick={() => handleBallClick(ball)}
            style={ball.style}
            className="w-9 h-9 rounded-full flex items-center justify-center p-0 transition-all duration-200 select-none hover:scale-110 active:scale-95"
          >
            {ball.isOpened ? (
              <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center font-black text-sm shadow-[0_4px_10px_rgba(0,0,0,0.6)] scale-150 z-20 animate-scale-up ${getBoardBallColorClass(ball.number)}`}>
                {ball.number}
              </div>
            ) : (
              <img
                src="/gold-ball.png"
                alt="로또볼"
                className="w-full h-full object-contain pointer-events-none drop-shadow-md"
              />
            )}
          </button>
        ))}
      </div>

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
    </>
  );
}