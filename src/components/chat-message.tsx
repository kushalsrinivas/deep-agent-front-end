"use client";

import { type Message } from "~/types/chat";
import { MarkdownRenderer } from "./markdown-renderer";
import {
  User,
  Bot,
  Copy,
  Check,
  Play,
  CheckCircle,
  ChevronRight,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { useState } from "react";
import CompanySummaryTable from "~/components/company-summary-table";

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const [showToolActivity, setShowToolActivity] = useState(false);
  const toolEvents = message.metadata?.toolEvents ?? [];

  // Try to extract JSON block from assistant message content and render a structured view
  const extractJsonFromContent = (
    content: string,
  ): { data: unknown | null; matchedBlock: string | null } => {
    if (!content) return { data: null, matchedBlock: null };

    const tryParse = (s: string | null | undefined): unknown | null => {
      if (!s) return null;
      try {
        return JSON.parse(s);
      } catch {
        return null;
      }
    };

    // 1) Fenced code block ```json\n...``` (or any language)
    const fenced = content.match(/```(\w+)?\s*\n([\s\S]*?)```/);
    if (fenced) {
      const candidate = fenced[2];
      const data = tryParse(candidate);
      if (data !== null) return { data, matchedBlock: fenced[0] };
    }

    // 2) Single backtick multi-line block `json\n...\n`
    const singleFence = content.match(
      /(^|\n)`\s*(\w+)\s*\n([\s\S]*?)\n`(?=\n|$)/,
    );
    if (singleFence) {
      const candidate = singleFence[3];
      const data = tryParse(candidate);
      if (data !== null) return { data, matchedBlock: singleFence[0] };
    }

    // 3) Bracket scan for first top-level JSON object
    const startIdx = content.indexOf("{");
    if (startIdx !== -1) {
      let i = startIdx;
      let depth = 0;
      let inString = false;
      let escape = false;
      for (; i < content.length; i++) {
        const ch = content[i];
        if (escape) {
          escape = false;
          continue;
        }
        if (ch === "\\") {
          escape = true;
          continue;
        }
        if (ch === '"') {
          inString = !inString;
          continue;
        }
        if (inString) continue;
        if (ch === "{") depth++;
        if (ch === "}") {
          depth--;
          if (depth === 0) {
            const jsonSlice = content.slice(startIdx, i + 1);
            const data = tryParse(jsonSlice);
            if (data !== null) return { data, matchedBlock: jsonSlice };
            break;
          }
        }
      }
    }

    return { data: null, matchedBlock: null };
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatJSON = (value: unknown) => {
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  };

  return (
    <div
      className={`group flex gap-3 p-4 transition-colors ${
        isUser
          ? "border-b border-white/5 bg-white/5 hover:bg-white/10"
          : "border-b border-white/5 bg-white/5 hover:bg-white/10"
      }`}
    >
      <div
        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full shadow-inner ${
          isUser
            ? "bg-gradient-to-br from-cyan-500 to-blue-600"
            : "bg-gradient-to-br from-zinc-700 to-zinc-800"
        }`}
      >
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-sm font-medium text-white">
            {isUser ? "You" : "Assistant"}
          </span>
          <span className="text-xs text-white/60">
            {formatTime(message.timestamp)}
          </span>
        </div>

        <div className="text-white/90">
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            (() => {
              const { data, matchedBlock } = extractJsonFromContent(
                message.content,
              );
              if (data && typeof data === "object" && data !== null) {
                const contentWithoutJson = matchedBlock
                  ? message.content.replace(matchedBlock, "").trim()
                  : message.content;
                return (
                  <div className="space-y-3">
                    <CompanySummaryTable
                      data={data as Record<string, unknown>}
                    />
                    {contentWithoutJson && (
                      <MarkdownRenderer content={contentWithoutJson} />
                    )}
                  </div>
                );
              }
              return <MarkdownRenderer content={message.content} />;
            })()
          )}

          {message.isStreaming && (
            <div className="mt-2 flex items-center gap-1">
              <div className="h-2 w-2 animate-pulse rounded-full bg-blue-500"></div>
              <span className="text-xs text-gray-500">Thinking...</span>
            </div>
          )}

          {toolEvents.length > 0 && (
            <div className="mt-3 rounded-md border border-white/10 bg-white/5">
              <button
                type="button"
                onClick={() => setShowToolActivity((v) => !v)}
                className="flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left"
                aria-expanded={showToolActivity}
              >
                <div className="text-xs font-medium text-white/80">
                  Tool activity ({toolEvents.length})
                </div>
                <ChevronRight
                  size={14}
                  className={`transition-transform ${showToolActivity ? "rotate-90" : "rotate-0"}`}
                />
              </button>
              {showToolActivity && (
                <div className="space-y-2 px-2 pb-2">
                  {toolEvents.map((ev, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs text-white/80"
                    >
                      {ev.kind === "functionCall" ? (
                        <Play size={14} className="mt-0.5 text-blue-400" />
                      ) : (
                        <CheckCircle
                          size={14}
                          className="mt-0.5 text-green-400"
                        />
                      )}
                      <div className="flex-1">
                        <div className="font-medium">
                          {ev.kind === "functionCall"
                            ? `Calling ${ev.name ?? "function"}`
                            : `Response from ${ev.name ?? "function"}`}
                          {ev.kind === "functionResponse" && ev.status
                            ? ` — ${ev.status}`
                            : null}
                        </div>
                        {ev.kind === "functionCall" &&
                          ev.args !== undefined && (
                            <pre className="mt-1 max-h-40 overflow-auto rounded bg-black/30 p-2 font-mono text-[10px] leading-4 text-white/80">
                              {formatJSON(ev.args)}
                            </pre>
                          )}
                        {ev.kind === "functionResponse" &&
                          ev.response !== undefined && (
                            <pre className="mt-1 max-h-40 overflow-auto rounded bg-black/30 p-2 font-mono text-[10px] leading-4 text-white/80">
                              {formatJSON(ev.response)}
                            </pre>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex-shrink-0 opacity-0 transition-opacity group-hover:opacity-100">
        <Button
          variant="ghost"
          size="sm"
          onClick={copyToClipboard}
          className="h-8 w-8 p-0 text-white/60 hover:text-white"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </Button>
      </div>
    </div>
  );
}
