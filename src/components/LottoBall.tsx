import React from "react";

interface LottoBallProps {
  number: number;
  size?: "sm" | "md";
}

export const LottoBall: React.FC<LottoBallProps> = ({ number, size = "md" }) => {
  // 로또 번호별 색상 지정
  const getBallColor = (num: number) => {
    if (num <= 10) return "bg-yellow-500 border-yellow-400";
    if (num <= 20) return "bg-blue-500 border-blue-400";
    if (num <= 30) return "bg-red-500 border-red-400";
    if (num <= 40) return "bg-gray-500 border-gray-400";
    return "bg-green-500 border-green-400";
  };

  const sizeClass = size === "sm" ? "w-8 h-8 text-xs" : "w-12 h-12 text-base";

  return (
    <div className={`rounded-full flex items-center justify-center font-bold text-white border-2 shadow-md ${getBallColor(number)} ${sizeClass}`}>
      {number}
    </div>
  );
};