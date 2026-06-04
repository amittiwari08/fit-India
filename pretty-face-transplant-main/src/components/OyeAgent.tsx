import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { dailyBrief, greetingForNow, oyeReply, oyeSuggestionChips } from "@/lib/oye";
import { entryDayKey, localDayKey } from "@/lib/date";
import { cn } from "@/lib/utils";

interface Msg { role: "oye" | "you"; text: string }

const STORAGE_KEY = "oye_chat_v1";

const OyeAgent = () => {
  const { user, allFoodLogs, allActivityLogs } = useAppContext();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [hasUnread, setHasUnread] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ctx = useMemo(() => {
    const today = localDayKey(new Date());
    const todayFoods = allFoodLogs.filter((f) => entryDayKey(f.date) === today);
    const todayActs = allActivityLogs.filter((a) => entryDayKey(a.date) === today);
    return {
      consumed: todayFoods.reduce((s, f) => s + (f.calories || 0), 0),
      burned: todayActs.reduce((s, a) => s + (a.calories || 0), 0),
      intakeTarget: user?.dailyCalorieIntake ?? 2000,
      burnTarget: user?.dailyCalorieBurn ?? 400,
      todayFoods,
      todayActs,
    };
  }, [allFoodLogs, allActivityLogs, user]);

  // Initial greeting on mount
  useEffect(() => {
    if (!user) return;
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setMessages(JSON.parse(stored));
        return;
      } catch { /* fall through */ }
    }
    const initial: Msg[] = [
      { role: "oye", text: greetingForNow(user) },
      { role: "oye", text: dailyBrief(user, ctx) },
    ];
    setMessages(initial);
    setHasUnread(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Persist
  useEffect(() => {
    if (messages.length) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
  }, [messages]);

  // Auto-scroll
  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    if (open) setHasUnread(false);
  }, [open, messages]);

  if (!user) return null;

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const youMsg: Msg = { role: "you", text: t };
    const oyeMsg: Msg = { role: "oye", text: oyeReply(t, user, ctx) };
    setMessages((m) => [...m, youMsg, oyeMsg]);
    setInput("");
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Oye chat"
        className={cn(
          "fixed z-50 bottom-24 lg:bottom-6 right-4 lg:right-6 h-14 w-14 rounded-full bg-gradient-primary text-primary-foreground shadow-ring grid place-items-center transition-transform hover:scale-105",
          open && "scale-95",
        )}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && hasUnread && (
          <span className="absolute top-1 right-1 h-3 w-3 rounded-full bg-accent border-2 border-background animate-pulse" />
        )}
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed z-50 bottom-44 lg:bottom-24 right-3 lg:right-6 w-[calc(100vw-1.5rem)] sm:w-96 max-w-md ft-card shadow-card border border-border overflow-hidden flex flex-col animate-fade-in-up">
          <header className="px-4 py-3 bg-gradient-hero text-primary-foreground flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white/20 grid place-items-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-extrabold leading-tight">Oye</p>
              <p className="text-xs text-white/85 leading-tight">Your cheeky wellness buddy</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="h-8 w-8 rounded-full hover:bg-white/15 grid place-items-center"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 px-4 py-4 space-y-3 overflow-y-auto max-h-[55vh] min-h-[280px] bg-secondary/30">
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "flex",
                  m.role === "you" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "px-3.5 py-2.5 rounded-2xl text-sm leading-snug max-w-[85%] whitespace-pre-wrap",
                    m.role === "you"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-card border border-border rounded-bl-md",
                  )}
                  dangerouslySetInnerHTML={{ __html: renderMd(m.text) }}
                />
              </div>
            ))}
          </div>

          <div className="px-3 pt-2 pb-3 border-t border-border bg-card">
            <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1 no-scrollbar">
              {oyeSuggestionChips.map((c) => (
                <button
                  key={c}
                  onClick={() => send(c)}
                  className="shrink-0 text-xs font-bold px-3 py-1.5 rounded-full bg-secondary hover:bg-secondary/70 transition"
                >
                  {c}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Oye anything…"
                className="flex-1 h-11 px-4 rounded-full bg-secondary text-sm font-medium outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="h-11 w-11 rounded-full bg-gradient-primary text-primary-foreground grid place-items-center disabled:opacity-50"
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

// Tiny markdown — bold only, plus escape
const renderMd = (s: string) => {
  const escaped = s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
};

export default OyeAgent;
