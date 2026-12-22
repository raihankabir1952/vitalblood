
"use client";

import { useState } from "react";
import {
  MessageCircle,
  X,
  Send,
  HeartPulse,
  Sparkles,
  LoaderCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const quickQuestions = [
  "Who can donate blood?",
  "How should I prepare before donating?",
  "What happens during blood donation?",
  "What should I do after donating?",
];

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (text = message) => {
    const userMessage = text.trim();

    if (!userMessage || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Something went wrong.");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: result.reply },
      ]);
    } catch (error) {
      console.error("Chatbot Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I couldn't respond right now. Please try again later.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chatbot Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close AI chatbot" : "Open AI chatbot"}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-brand-fill px-4 py-3 text-white shadow-xl transition-all duration-300 hover:scale-105 hover:bg-brand-fill-deep active:scale-95"
      >
        {isOpen ? (
          <X size={21} />
        ) : (
          <>
            <span className="relative flex h-8 w-8 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-white/20" />
              <MessageCircle
                size={23}
                className="relative transition-transform duration-300 group-hover:rotate-12"
              />
            </span>

            <span className="text-sm font-semibold tracking-wide">
              Ask AI
            </span>

            <Sparkles size={15} className="text-white/80" />
          </>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[520px] w-[calc(100%-2rem)] max-w-[380px] animate-in slide-in-from-bottom-5 fade-in flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl duration-300 sm:right-6">
          {/* Header */}
          <div className="flex items-center justify-between bg-brand-fill px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <HeartPulse size={23} />
              </div>

              <div>
                <h3 className="font-semibold">VitalBlood AI</h3>
                <p className="text-xs text-white/80">
                  Your Blood Donation Assistant
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full p-2 transition hover:bg-white/15"
              aria-label="Close chatbot"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-soft p-4">
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-surface p-4 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 text-brand">
                    <Sparkles size={17} />
                    <p className="text-sm font-semibold">
                      Hello! How can I help you?
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-ink-muted-strong">
                    Ask me anything about blood donation, donor eligibility,
                    preparation, and aftercare.
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-ink-muted">
                    QUICK QUESTIONS
                  </p>

                  <div className="space-y-2">
                    {quickQuestions.map((question) => (
                      <button
                        key={question}
                        onClick={() => handleSend(question)}
                        disabled={loading}
                        className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-left text-sm text-ink-soft transition hover:border-brand hover:text-brand disabled:opacity-50"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex ${
                  item.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2.5 text-sm leading-relaxed ${
                    item.role === "user"
                      ? "rounded-br-none bg-brand-fill text-white"
                      : "rounded-bl-none bg-surface text-ink-soft shadow-sm"
                  }`}
                >
                  {item.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-xl bg-surface px-4 py-3 text-sm text-ink-muted shadow-sm">
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-brand"
                  />
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Medical Disclaimer */}
          <div className="border-t border-line-soft bg-surface px-4 py-2">
            <p className="text-center text-[10px] leading-relaxed text-ink-muted">
              AI provides general information only. Consult a healthcare
              professional for personal medical advice.
            </p>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-line-soft bg-surface p-3"
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about blood donation..."
              disabled={loading}
              className="min-w-0 flex-1 rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-fill text-white transition hover:bg-brand-fill-deep disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <Send size={17} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
