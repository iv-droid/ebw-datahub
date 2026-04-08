import { useState, useRef, useEffect, useCallback } from "react";
import { Send, ArrowRight, Coffee, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const INITIAL_MESSAGE: Message = {
  role: "assistant",
  content:
    "I believe no one is you and THAT is your power.\n\nMy goal is to help aspiring innovators gain access to the clarity, confidence, know-how, a proven pathway, access and support to succeed.\n\nMy other goal is finding innovators and influencers we can bring together with the world's leading brands, investors and world leaders to help shape the future of our global economy.\n\nSo if this sounds like you, I'd love to get to know — **in an ideal world, what would you love to create, build or do?**",
};

export default function IVCoffeeChat() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showAssessmentCTA, setShowAssessmentCTA] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 100)}px`;
    }
  }, [input]);

  const isSendingRef = useRef(false);

  const handleSend = async () => {
    if (!input.trim() || isStreaming || isSendingRef.current) return;
    isSendingRef.current = true;

    const userMessage = input.trim();
    setInput("");
    if (inputRef.current) inputRef.current.style.height = "auto";

    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: userMessage },
    ];
    setMessages(updatedMessages);
    setIsStreaming(true);

    try {
      const apiMessages = updatedMessages
        .filter((m) => m !== INITIAL_MESSAGE)
        .map((m) => ({ role: m.role, content: m.content }));

      console.log("[IV Chat] Sending", apiMessages.length, "messages");

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL || `https://ggymfztavwgwitnqbkcd.supabase.co`}/functions/v1/iv-landing-chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: apiMessages }),
        }
      );

      console.log("[IV Chat] Response status:", response.status, "content-type:", response.headers.get("content-type"));

      if (!response.ok) {
        const errText = await response.text();
        console.error("[IV Chat] Error response:", errText);
        throw new Error("Chat service unavailable");
      }

      // Try to read the full response text and parse SSE from it
      // This works whether the response is streamed or buffered
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let assistantContent = "";
      let fullText = "";

      // Add empty assistant message to stream into
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      // Read all chunks
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;

        // Process all complete lines so far
        const lines = fullText.split("\n");
        // Keep last potentially incomplete line in fullText
        fullText = lines.pop() || "";

        for (const rawLine of lines) {
          const line = rawLine.replace(/\r$/, "");
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") continue;

          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantContent += delta;
              const displayContent = assistantContent.replace(
                /\[READY_FOR_ASSESSMENT\]/g,
                ""
              );
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: "assistant",
                  content: displayContent.trim(),
                };
                return updated;
              });
            }
          } catch {
            // Skip malformed lines
            console.warn("[IV Chat] Skipping unparseable line:", line.slice(0, 80));
          }
        }
      }

      // Process any remaining text
      if (fullText.trim()) {
        const remainingLines = fullText.split("\n");
        for (const rawLine of remainingLines) {
          const line = rawLine.replace(/\r$/, "");
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) assistantContent += delta;
          } catch { /* skip */ }
        }
        if (assistantContent) {
          const displayContent = assistantContent.replace(/\[READY_FOR_ASSESSMENT\]/g, "");
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              role: "assistant",
              content: displayContent.trim(),
            };
            return updated;
          });
        }
      }

      console.log("[IV Chat] Final content length:", assistantContent.length);

      // If we got no content at all, show a fallback
      if (!assistantContent.trim()) {
        console.error("[IV Chat] No content received from stream");
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: "I'm here! Sometimes my connection takes a moment. Could you try sending that again? 💛",
          };
          return updated;
        });
      }

      // Check for assessment routing signal
      if (assistantContent.includes("[READY_FOR_ASSESSMENT]")) {
        setShowAssessmentCTA(true);
      }
    } catch (error) {
      console.error("IV chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'd love to chat more, but I'm having a brief connection issue. In the meantime, you can **get started right away** — it only takes 10 minutes!",
        },
      ]);
      setShowAssessmentCTA(true);
    } finally {
      setIsStreaming(false);
      isSendingRef.current = false;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full mx-auto flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
          <Coffee className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">IV • AI Chief of Staff</p>
          <p className="text-xs text-muted-foreground">Let's have coffee ☕</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-muted-foreground">Online</span>
        </div>
      </div>

      {/* Messages */}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4 min-h-0" style={{ minHeight: '200px' }}>
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-md"
                  : "bg-muted text-foreground rounded-bl-md"
              }`}
            >
              {msg.role === "assistant" ? (
                <div className="prose prose-sm max-w-none [&>p]:mb-2 [&>p:last-child]:mb-0">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {isStreaming && messages[messages.length - 1]?.content === "" && (
          <div className="flex justify-start">
            <div className="bg-muted px-4 py-3 rounded-2xl rounded-bl-md">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        {/* Assessment CTA */}
        {showAssessmentCTA && (
          <div className="flex justify-center pt-2">
            <Link to="/assessment/lite">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 font-bold gap-2 shadow-xl shadow-primary/30 animate-in fade-in slide-in-from-bottom-4"
              >
                Start by Getting Your ONE Signal Free — Under 10 min
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border px-4 py-3">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell IV about your vision..."
            rows={1}
            className="flex-1 resize-none bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isStreaming}
            size="icon"
            className="h-10 w-10 rounded-xl shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex items-center justify-between mt-2 px-1">
          <p className="text-[10px] text-muted-foreground">
            Press Enter to send
          </p>
          <Link
            to="/assessment/lite"
            className="text-[10px] text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
          >
            Prefer a form? Start here →
          </Link>
        </div>
      </div>
    </div>
  );
}
