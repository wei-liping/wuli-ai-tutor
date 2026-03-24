import React, { useState, useEffect, useMemo } from "react";
import "katex/dist/katex.min.css";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  Send,
  Image as ImageIcon,
  CheckCircle2,
  HelpCircle,
  XCircle,
  BrainCircuit,
  ChevronRight,
  BookOpen,
  Lightbulb,
} from "lucide-react";
import { cn } from "../lib/utils";
import { parsePhysicsModel } from "../prompts";
import type { Message } from "../types";

interface TutorViewProps {
  messages: Message[];
  isTyping: boolean;
  input: string;
  setInput: (v: string) => void;
  image: string | null;
  setImage: (v: string | null) => void;
  handleSend: (
    customMessage?: string,
    isFeedback?: boolean,
    isUnderstood?: boolean,
  ) => void;
  showFeedbackInput: boolean;
  setShowFeedbackInput: (v: boolean) => void;
  feedbackText: string;
  setFeedbackText: (v: string) => void;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export function TutorView({
  messages,
  isTyping,
  input,
  setInput,
  image,
  setImage,
  handleSend,
  showFeedbackInput,
  setShowFeedbackInput,
  feedbackText,
  setFeedbackText,
  onImageChange,
  messagesEndRef,
}: TutorViewProps) {
  const originalQuestion = useMemo(() => {
    const firstUserMsg = messages.find((m) => m.role === "user");
    if (!firstUserMsg) return null;
    return typeof firstUserMsg.displayContent === "string"
      ? firstUserMsg.displayContent
      : typeof firstUserMsg.content === "string"
        ? firstUserMsg.content
        : (firstUserMsg.content as any[])?.[0]?.text || null;
  }, [messages]);

  const originalImage = useMemo(() => {
    const firstUserMsg = messages.find((m) => m.role === "user");
    if (!firstUserMsg) return null;
    if (Array.isArray(firstUserMsg.content)) {
      const imgContent = firstUserMsg.content.find(
        (c: any) => c.type === "image_url",
      );
      return imgContent?.image_url?.url || null;
    }
    return null;
  }, [messages]);

  const physicsModels = useMemo(() => {
    for (const msg of messages) {
      if (msg.role === "assistant") {
        const content = msg.displayContent || msg.content || "";
        const models = parsePhysicsModel(content);
        if (models && models.length > 0) return models;
      }
    }
    return null;
  }, [messages]);

  const [isFormulaComplete, setIsFormulaComplete] = useState(true);

  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    const isAssistantStreaming = lastMsg?.role === "assistant" && isTyping;

    if (isAssistantStreaming) {
      const content = lastMsg?.displayContent || lastMsg?.content || "";
      const openBraces =
        (content.match(/\{/g) || []).length -
        (content.match(/\}/g) || []).length;
      const incompleteCmds =
        /\\(frac|sqrt|sum|int|lim|log|sin|cos|tan|exp|left|right)$/.test(
          content,
        );

      if (openBraces > 0 || incompleteCmds) {
        setIsFormulaComplete(false);
        const timer = setTimeout(() => {
          setIsFormulaComplete(true);
        }, 300);
        return () => clearTimeout(timer);
      }
    }

    setIsFormulaComplete(true);
  }, [messages, isTyping]);

  const SafeMarkdown = ({
    content,
    isStreaming,
  }: {
    content: string;
    isStreaming: boolean;
  }) => {
    const cleanContent = content
      .replace(/\[\[MODEL:.*?\]\]\s*/g, "")
      .replace(/\[\[FEEDBACK_REQUIRED\]\]/g, "")
      .replace(/---\s*$/gm, "")
      .trim();

    if (isStreaming && !isFormulaComplete) {
      if (cleanContent.includes("\\frac{") && !cleanContent.endsWith("}")) {
        return (
          <pre className="whitespace-pre-wrap font-sans text-sm">
            {cleanContent}
          </pre>
        );
      }
    }
    return (
      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
        {cleanContent}
      </ReactMarkdown>
    );
  };

  const renderMessageContent = (msg: Message, i: number) => {
    if (msg.role === "user") {
      return (
        <div className="space-y-2">
          <p className="text-[15px]">
            {msg.displayContent ||
              (typeof msg.content === "string"
                ? msg.content
                : (msg.content as any)[0].text)}
          </p>
          {Array.isArray(msg.content) && msg.content.length > 1 && (
            <div className="relative">
              <img
                src={msg.content[1].image_url.url}
                alt="Uploaded"
                className="max-w-xs rounded-xl mt-2 border border-white/20"
              />
            </div>
          )}
        </div>
      );
    }
    return (
      <SafeMarkdown
        content={msg.displayContent || msg.content}
        isStreaming={isTyping && i === messages.length - 1}
      />
    );
  };

  return (
    <>
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        {/* Left Sidebar - Static Context */}
        {messages.length > 0 && (
          <aside className="hidden md:flex md:w-72 lg:w-80 flex-col border-r border-[#2E2A4A] bg-[#1A1726] overflow-y-auto">
            <div className="p-5 space-y-5">
              {/* Original Question */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-violet-400 font-semibold uppercase tracking-wider text-xs">
                  <BookOpen size={14} />
                  原题
                </div>
                {originalImage && (
                  <img
                    src={originalImage}
                    alt="Original question"
                    className="w-full rounded-xl border border-[#2E2A4A]"
                  />
                )}
                {originalQuestion && (
                  <div className="prose prose-sm prose-invert max-w-none leading-relaxed text-[13px]">
                    <ReactMarkdown
                      remarkPlugins={[remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                    >
                      {originalQuestion}
                    </ReactMarkdown>
                  </div>
                )}
              </div>

              {/* Physical Model Summary */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-green-400 font-semibold uppercase tracking-wider text-xs">
                  <Lightbulb size={14} />
                  物理模型
                </div>
                <div className="p-3 bg-green-500/10 rounded-xl border border-green-500/20">
                  {physicsModels ? (
                    <div className="flex flex-wrap gap-1.5">
                      {physicsModels.map((model, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-green-500/20 text-green-300 rounded-lg text-xs font-medium"
                        >
                          {model}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#9B95A8]">
                      {messages.filter((m) => m.role === "assistant").length > 0
                        ? "正在分析中..."
                        : "等待题目输入..."}
                    </p>
                  )}
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-violet-400 font-semibold uppercase tracking-wider text-xs">
                  <BrainCircuit size={14} />
                  学习进度
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#9B95A8]">
                  <span>已讲解</span>
                  <span className="text-violet-400 font-semibold">
                    {messages.filter((m) => m.role === "assistant").length}
                  </span>
                  <span>步</span>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Right - Chat Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-5 scroll-smooth">
            {/* Welcome Screen */}
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="w-14 h-14 bg-gradient-to-tr from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-violet-500/20 rotate-3 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                  <BrainCircuit size={28} className="relative z-10" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold tracking-tight text-[#E8E4F0]">
                    滴！悟理 AI 上线
                  </h2>
                  <p className="text-sm text-[#9B95A8] max-w-md mx-auto leading-relaxed">
                    准备好点亮今天的新知识点了吗？把题目砸过来吧！
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                  {[
                    { t: "受力分析图解", d: "建立受力模型，找准合力" },
                    { t: "运动学方程", d: "分段分析，代入公式" },
                    { t: "电学回路", d: "基尔霍夫定律，串并联" },
                    { t: "变式题训练", d: "根据疑惑，举一反三" },
                  ].map((item) => (
                    <div
                      key={item.t}
                      className="group p-3.5 bg-[#1E1B2E] rounded-xl border border-[#2E2A4A] text-left hover:border-violet-500/40 hover:bg-violet-500/5 transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-semibold text-[#E8E4F0]">
                          {item.t}
                        </span>
                        <ChevronRight
                          size={14}
                          className="text-[#6B6580] group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all"
                        />
                      </div>
                      <p className="text-xs text-[#9B95A8]">{item.d}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "flex flex-col w-full max-w-3xl mx-auto animate-in fade-in duration-300",
                  msg.role === "user" ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "relative text-[15px] leading-relaxed",
                    msg.role === "user"
                      ? "bg-violet-500/90 text-white px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-[80%]"
                      : "text-[#E8E4F0] w-full",
                  )}
                >
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-7 h-7 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-[11px] font-bold">
                        悟
                      </div>
                      <span className="text-xs font-medium text-[#6B6580]">
                        Physics Tutor
                      </span>
                    </div>
                  )}
                  <div
                    className={cn(
                      "prose prose-sm max-w-none leading-relaxed",
                      "prose-invert",
                      "prose-p:my-1.5 prose-headings:my-2 prose-li:my-0.5 prose-ul:my-1.5 prose-ol:my-1.5",
                    )}
                  >
                    {renderMessageContent(msg, i)}
                  </div>
                  {msg.role === "assistant" &&
                    i === messages.length - 1 &&
                    !isTyping &&
                    (msg.isStepFinished ||
                      (msg.content && String(msg.content).length > 100)) && (
                      <div className="mt-4 pt-3 border-t border-[#2E2A4A] flex flex-wrap gap-2.5 animate-in slide-in-from-top-2 duration-500">
                        <button
                          onClick={() => handleSend(undefined, true, true)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-400 rounded-xl hover:bg-green-500/20 transition-all text-sm font-medium border border-green-500/20 active:scale-[0.97]"
                        >
                          <CheckCircle2 size={16} /> 懂了，继续
                        </button>
                        <button
                          onClick={() => setShowFeedbackInput(true)}
                          className="flex items-center gap-2 px-4 py-2 bg-orange-500/10 text-orange-400 rounded-xl hover:bg-orange-500/20 transition-all text-sm font-medium border border-orange-500/20 active:scale-[0.97]"
                        >
                          <HelpCircle size={16} /> 没有明白
                        </button>
                      </div>
                    )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex max-w-3xl mx-auto items-start py-2">
                <div className="bg-[#1E1B2E] rounded-xl px-4 py-3 flex items-center gap-2">
                  <div className="flex gap-1">
                    <span
                      className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce"
                      style={{ animationDelay: "200ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce"
                      style={{ animationDelay: "400ms" }}
                    />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-12" />
          </div>

          {/* Input Footer */}
          <footer className="px-4 py-3 bg-[#1A1726] border-t border-[#2E2A4A] z-10">
            <div className="max-w-3xl mx-auto relative">
              {image && (
                <div className="absolute bottom-full mb-3 left-0 p-2.5 bg-[#1E1B2E] rounded-xl shadow-lg border border-[#2E2A4A] flex items-center gap-3 animate-in slide-in-from-bottom-3">
                  <img
                    src={image}
                    className="h-16 w-16 object-cover rounded-lg"
                    alt="Preview"
                  />
                  <button
                    onClick={() => setImage(null)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors shadow-md"
                  >
                    <XCircle size={14} />
                  </button>
                </div>
              )}
              <div className="flex items-end gap-2 bg-[#1E1B2E] p-2 rounded-2xl border border-[#2E2A4A] focus-within:bg-[#222040] focus-within:ring-2 focus-within:ring-violet-500/20 focus-within:border-violet-500/40 transition-all duration-300">
                <label className="p-2.5 cursor-pointer hover:bg-violet-500/10 rounded-xl text-violet-400 transition-all active:scale-90">
                  <ImageIcon size={20} />
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={onImageChange}
                  />
                </label>
                <textarea
                  rows={1}
                  className="flex-1 bg-transparent border-none outline-none py-2 px-2 resize-none max-h-36 text-sm text-[#E8E4F0] placeholder:text-[#6B6580]"
                  placeholder="输入物理题目或问题…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />
                <button
                  onClick={() => handleSend()}
                  disabled={isTyping || (!input && !image)}
                  className="p-2.5 bg-violet-500 text-white rounded-xl hover:bg-violet-600 disabled:opacity-20 disabled:grayscale transition-all shadow-md active:scale-90"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </footer>

          {/* Feedback Modal */}
          {showFeedbackInput && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[100] backdrop-blur-md animate-in fade-in duration-300">
              <div className="bg-[#1E1B2E] rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-[#2E2A4A]">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 bg-orange-500/15 text-orange-400 rounded-xl">
                    <HelpCircle size={22} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#E8E4F0]">
                      哪里没听明白？
                    </h3>
                    <p className="text-sm text-[#9B95A8] mt-0.5">
                      输入疑惑，我将为你定制变式题并重新讲解
                    </p>
                  </div>
                </div>
                <textarea
                  className="w-full border border-[#2E2A4A] bg-[#262240] rounded-xl p-4 text-sm text-[#E8E4F0] placeholder:text-[#6B6580] focus:ring-2 focus:ring-violet-500/20 focus:bg-[#2E2A4A] focus:border-violet-500/40 outline-none min-h-[120px] transition-all"
                  placeholder="例如：我不理解为什么受力分析时忽略了摩擦力..."
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                />
                <div className="flex justify-end gap-3 mt-4">
                  <button
                    onClick={() => setShowFeedbackInput(false)}
                    className="px-4 py-2 text-sm text-[#9B95A8] hover:bg-[#262240] rounded-xl font-medium transition-all"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => handleSend(undefined, true, false)}
                    className="px-5 py-2 bg-violet-500 text-white rounded-xl text-sm font-medium shadow-md hover:bg-violet-600 active:scale-[0.97] transition-all"
                  >
                    发送反馈
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
