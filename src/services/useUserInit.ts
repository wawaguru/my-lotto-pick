import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { getUnifiedUserId } from "../lib/toss";

export function useUserinit() {
  // 💡 userId를 관리할 상태(State) 정의 (처음에는 null)
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const id = await getUnifiedUserId();
        if (!id) return;

        // Supabase 유저 확인 로직
        const { error: selectError } = await supabase
          .from("lotto_users")
          .select("user_id")
          .eq("user_id", id)
          .single();

        // 유저 정보가 없으면 신규 등록
        if (selectError && selectError.code === "PGRST116") {
          await supabase.from("lotto_users").insert([
            { user_id: id, total_points: 0, ad_click_count: 0 }
          ]);
        }

        // 로컬 스토리지 저장 및 상태 업데이트
        localStorage.setItem("lotto_user_id", id);
        setUserId(id); // 💡 여기서 상태를 변경해주어야 리턴받는 곳에서 감지합니다.
      } catch (err) {
        console.error("사용자 처리 중 오류:", err);
      }
    };

    init();
  }, []); // 최초 1회만 실행

  // 💡 다른 컴포넌트에서 꺼내 쓸 수 있도록 userId를 리턴합니다.
  return userId;
}