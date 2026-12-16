import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MessageCircle, Send, X } from "lucide-react";
import { cn } from "../lib/utils";
import { main } from "../hooks/useChatBot";
import { type Message} from "../types";

gsap.registerPlugin(useGSAP);

// 답변을 기다리는 동안 보여주는 점 세 개
function TypingDots() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // 동작 줄이기를 켠 사용자에게는 멈춘 점만 보여준다
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(".dot", { y: -4, opacity: 1, duration: 0.4, ease: "sine.inOut", stagger: { each: 0.15, repeat: -1, yoyo: true } });
    });
  }, { scope: ref });

  return (
    <div
      ref={ref}
      role="status"
      aria-label="답변 작성 중"
      className="mt-3 flex w-fit gap-1 rounded-2xl rounded-tl-sm bg-white/10 px-4 py-3"
    >
      {[0, 1, 2].map((i) => (
        <span key={i} className="dot h-1.5 w-1.5 rounded-full bg-white opacity-40" />
      ))}
    </div>
  );
}

export function ChatBotModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] =  useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // 메시지가 추가되거나 로딩 표시가 뜨거나 창을 열면 맨 아래로 스크롤
  useEffect(() => {
    const list = listRef.current;
    if (!list || !isOpen) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ top: list.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, isLoading, isOpen]);

  // ESC로 닫기
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      {/* 우측 하단 원형 버튼 */}
      <button
        type="button"
        aria-label="챗봇 열기"
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full px-5 py-5",
          "bg-cream text-ink text-sm font-semibold shadow-lg transition hover:scale-105 active:scale-95",
          isOpen && "pointer-events-none scale-0 opacity-0"
        )}
      >
        <MessageCircle className="h-5 w-5" />
      </button>

      {/* 모달: 모바일은 전체 화면, md 이상은 우측 중앙 */}
      <div
        role="dialog"
        aria-label="챗봇"
        aria-hidden={!isOpen}
        className={cn(
          "fixed z-50 flex flex-col bg-stone-900 text-white shadow-2xl transition-all duration-200",
          "inset-0",
          "md:inset-auto md:right-6 md:top-1/2 md:h-140 md:max-h-[80vh] md:w-95 md:-translate-y-1/2",
          "md:rounded-2xl md:border md:border-white/10",
          isOpen ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0 md:-translate-y-[45%]"
        )}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-sm font-light tracking-widest">ART GUIDE</h2>
          <button
            type="button"
            aria-label="챗봇 닫기"
            onClick={() => setIsOpen(false)}
            className="rounded-full p-1 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 메시지 영역 */}
        <div ref={listRef} className="flex-1 overflow-y-auto px-5 py-4">
          <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-white/10 px-4 py-2 text-sm leading-relaxed">
            안녕하세요! 작품에 대해 궁금한 점을 물어보세요.
          </div>
            {messages.map((m,i) => (
              <div
              key={i}
              className={cn(
                "mt-3 max-w-[80%] w-fit rounded-2xl px-4 py-2 text-sm leading-relaxed",
                m.role === "user"
                  ? "ml-auto rounded-tr-sm bg-white text-[#4A0E0E]"
                  : "rounded-tl-sm bg-white/10"
              )}
            >
              {m.content}
              </div>
            ))}
          {isLoading && <TypingDots />}
        </div>

        {/* 입력창 */}
        <form
          onSubmit={
            (e) => {e.preventDefault();
              if(!input.trim() || isLoading)return;
              const question:Message = {role:"user", content:input};
              const next = [...messages, question];
              setMessages(next);
              setIsLoading(true);
              main(next.filter(m => !m.error).map(({ role, content }) => ({ role, content })))
              .then(reply => setMessages(prev => [...prev, {role:"assistant", content:reply}]))
              .catch((err: Error) => {
                console.error(err);
                // 실패한 질문도 error로 표시해 다음 요청의 대화 이력에서 뺀다 (남겨두면 다음 질문까지 계속 거부될 수 있음)
                setMessages(prev => [
                  ...prev.map(m => m === question ? {...m, error: true} : m),
                  {role:"assistant", content: err.message || "잠시 후 다시 시도해주세요.", error: true},
                ]);
              })
              .finally(() => setIsLoading(false));
              setInput("");}
            }
          className="flex items-center gap-2 border-t border-white/10 px-4 py-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="메시지를 입력하세요"
            maxLength={1000} // Edge Function의 MAX_INPUT_LENGTH와 같은 값
            className="flex-1 rounded-full bg-white/10 px-4 py-2 text-sm outline-none placeholder:text-white/40 focus:bg-white/15"
          />
          <button
            type="submit"
            aria-label="보내기"
            disabled={isLoading}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#4A0E0E] transition hover:scale-105 disabled:pointer-events-none disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </>
  );
}
