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
  // Extract original question (first user message) for static sidebar
  const originalQuestion = useMemo(() => {
    const firstUserMsg = messages.find((m) => m.role === "user");
    if (!firstUserMsg) return null;
    return typeof firstUserMsg.displayContent === "string"
      ? firstUserMsg.displayContent
      : typeof firstUserMsg.content === "string"
        ? firstUserMsg.content
        : (firstUserMsg.content as any[])?.[0]?.text || null;
  }, [messages]);

  // Extract first user image for static sidebar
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

  // Debounce state for formula rendering - prevents KaTeX crashes during streaming
  const [isFormulaComplete, setIsFormulaComplete] = useState(true);

  useEffect(() => {
    // Check if the last assistant message has incomplete LaTeX formulas
    const lastMsg = messages[messages.length - 1];
    const isAssistantStreaming = lastMsg?.role === "assistant" && isTyping;

    if (isAssistantStreaming) {
      // Check for incomplete LaTeX: unclosed braces, incomplete commands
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
        // Debounce: wait for more content
        const timer = setTimeout(() => {
          setIsFormulaComplete(true);
        }, 300);
        return () => clearTimeout(timer);
      }
    }

    setIsFormulaComplete(true);
    // setDebouncedMessages(messages);
  }, [messages, isTyping]);

  // Custom component to handle potentially incomplete formulas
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

    // Simple heuristic: if streaming and has incomplete LaTeX, show raw text
    if (isStreaming && !isFormulaComplete) {
      // Check for obviously incomplete formulas
      if (cleanContent.includes("\\frac{") && !cleanContent.endsWith("}")) {
        return (
          <pre className="whitespace-pre-wrap font-sans">{cleanContent}</pre>
        );
      }
    }
    return (
      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
        {cleanContent}
      </ReactMarkdown>
    );
  };

  // Render message content
  const renderMessageContent = (msg: Message, i: number) => {
    if (msg.role === "user") {
      return (
        <div className="space-y-4">
          <p className="font-medium">
            {msg.displayContent ||
              (typeof msg.content === "string"
                ? msg.content
                : (msg.content as any)[0].text)}
          </p>
          {Array.isArray(msg.content) && msg.content.length > 1 && (
            <div className="relative group/img">
              <img
                src={msg.content[1].image_url.url}
                alt="Uploaded"
                className="max-w-md rounded-[2rem] mt-4 border-4 border-white/20 shadow-2xl group-hover/img:scale-[1.02] transition-transform duration-500"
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
        {/* Left Sidebar - Static Context (only show when there are messages) */}
        {messages.length > 0 && (
          <aside className="hidden md:flex md:w-80 lg:w-96 flex-col border-r border-[#2E2A4A] bg-[#1A1726] overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Original Question */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-violet-400 font-bold uppercase tracking-widest text-sm">
                  <BookOpen size={16} />
                  原题
                </div>
                {originalImage && (
                  <img
                    src={originalImage}
                    alt="Original question"
                    className="w-full rounded-2xl border-2 border-[#2E2A4A] shadow-lg"
                  />
                )}
                {originalQuestion && (
                  <div className="prose prose-sm prose-invert max-w-none leading-relaxed">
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
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-green-400 font-bold uppercase tracking-widest text-sm">
                  <Lightbulb size={16} />
                  物理模型
                </div>
                <div className="p-4 bg-green-500/10 rounded-2xl border border-green-500/20">
                  {physicsModels ? (
                    <div className="flex flex-wrap gap-2">
                      {physicsModels.map((model, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 bg-green-500/20 text-green-300 rounded-xl text-sm font-bold"
                        >
                          {model}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#9B95A8]">
                      {messages.filter((m) => m.role === "assistant").length > 0
                        ? "正在分析中..."
                        : "等待题目输入..."}
                    </p>
                  )}
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-violet-400 font-bold uppercase tracking-widest text-sm">
                  <BrainCircuit size={16} />
                  学习进度
                </div>
                <div className="flex items-center gap-2 text-sm text-[#9B95A8]">
                  <span>已讲解</span>
                  <span className="text-violet-400 font-bold">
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
          <div className="flex-1 overflow-y-auto px-4 md:px-8 py-8 space-y-12 scroll-smooth">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-3xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <div className="w-24 h-24 bg-gradient-to-tr from-violet-500 to-purple-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-violet-500/25 rotate-3 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                  <BrainCircuit size={48} className="relative z-10" />
                </div>
                <div className="space-y-4">
                  <h2 className="text-5xl font-black tracking-tight text-[#E8E4F0]">
                    滴！悟理 AI 上线
                  </h2>
                  <p className="text-2xl text-[#9B95A8] font-medium max-w-xl mx-auto leading-relaxed">
                    准备好点亮今天的新知识点了吗？
                    <br />
                    把题目砸过来吧！
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-xl">
                  {[
                    { t: "受力分析图解", d: "建立受力模型，找准合力" },
                    { t: "运动学方程", d: "分段分析，代入公式" },
                    { t: "电学回路", d: "基尔霍夫定律，串并联" },
                    { t: "变式题训练", d: "根据疑惑，举一反三" },
                  ].map((item) => (
                    <div
                      key={item.t}
                      className="group p-6 bg-[#1E1B2E] rounded-3xl border border-[#2E2A4A] text-left hover:border-violet-500/50 hover:bg-violet-500/10 transition-all cursor-pointer active:scale-95"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-lg font-black text-[#E8E4F0]">
                          {item.t}
                        </span>
                        <ChevronRight
                          size={18}
                          className="text-[#6B6580] group-hover:text-violet-400 group-hover:translate-x-1 transition-all"
                        />
                      </div>
                      <p className="text-sm text-[#9B95A8]">{item.d}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "flex flex-col w-full max-w-4xl mx-auto group animate-in fade-in duration-500",
                  msg.role === "user" ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "relative leading-loose text-xl md:text-[1.125rem]",
                    msg.role === "user"
                      ? "bg-violet-500 text-white px-8 py-5 rounded-[2.5rem] rounded-tr-none shadow-xl shadow-violet-500/20 max-w-[85%]"
                      : "text-[#E8E4F0] w-full",
                  )}
                >
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-sm font-black shadow-lg shadow-violet-500/20">
                        悟
                      </div>
                      <span className="text-sm font-black text-[#6B6580] uppercase tracking-[0.2em]">
                        Physics Tutor
                      </span>
                    </div>
                  )}
                  <div
                    className={cn(
                      "prose max-w-none prose-lg leading-relaxed",
                      msg.role === "user" ? "prose-invert" : "prose-invert",
                    )}
                  >
                    {renderMessageContent(msg, i)}
                  </div>
                  {msg.role === "assistant" &&
                    i === messages.length - 1 &&
                    !isTyping &&
                    (msg.isStepFinished ||
                      (msg.content && String(msg.content).length > 100)) && (
                      <div className="mt-10 pt-8 border-t border-[#2E2A4A] flex flex-wrap gap-5 animate-in slide-in-from-top-4 duration-700">
                        <button
                          onClick={() => handleSend(undefined, true, true)}
                          className="flex items-center gap-3 px-8 py-4 bg-green-500/10 text-green-400 rounded-2xl hover:bg-green-500/20 transition-all font-black border-2 border-green-500/20 active:scale-95"
                        >
                          <CheckCircle2 size={24} /> 懂了，继续
                        </button>
                        <button
                          onClick={() => setShowFeedbackInput(true)}
                          className="flex items-center gap-3 px-8 py-4 bg-orange-500/10 text-orange-400 rounded-2xl hover:bg-orange-500/20 transition-all font-black border-2 border-orange-500/20 active:scale-95"
                        >
                          <HelpCircle size={24} /> 没有明白，输入具体疑惑
                        </button>
                      </div>
                    )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex max-w-4xl mx-auto items-start py-6">
                <div className="bg-[#1E1B2E] rounded-2xl px-8 py-5 flex items-center gap-3">
                  <div className="flex gap-1">
                    <span
                      className="w-2 h-2 bg-violet-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-2 h-2 bg-violet-500 rounded-full animate-bounce"
                      style={{ animationDelay: "200ms" }}
                    />
                    <span
                      className="w-2 h-2 bg-violet-500 rounded-full animate-bounce"
                      style={{ animationDelay: "400ms" }}
                    />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-20" />
          </div>

          {/* Input Footer - now inside right panel */}
          <footer className="p-8 bg-[#1A1726] border-t border-[#2E2A4A] z-10 shadow-2xl shadow-black/30">
            <div className="max-w-4xl mx-auto relative">
              {image && (
                <div className="absolute bottom-full mb-8 left-0 p-4 bg-[#1E1B2E] rounded-[2.5rem] shadow-2xl border border-[#2E2A4A] flex items-center gap-5 animate-in slide-in-from-bottom-6">
                  <img
                    src={image}
                    className="h-28 w-28 object-cover rounded-[1.5rem] shadow-inner"
                    alt="Preview"
                  />
                  <button
                    onClick={() => setImage(null)}
                    className="absolute -top-4 -right-4 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors shadow-xl"
                  >
                    <XCircle size={20} />
                  </button>
                </div>
              )}
              <div className="flex items-end gap-4 bg-[#1E1B2E] p-4 rounded-[3rem] border-2 border-[#2E2A4A] focus-within:bg-[#262240] focus-within:ring-4 focus-within:ring-violet-500/15 focus-within:border-violet-500/50 transition-all duration-500">
                <label className="p-5 cursor-pointer hover:bg-violet-500/15 rounded-full text-violet-400 transition-all active:scale-90">
                  <ImageIcon size={30} />
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={onImageChange}
                  />
                </label>
                <textarea
                  rows={1}
                  className="flex-1 bg-transparent border-none outline-none py-5 px-3 resize-none max-h-48 text-xl text-[#E8E4F0] placeholder:text-[#6B6580] font-bold"
                  placeholder="砸一道物理题过来吧..."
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
                  className="p-5 bg-violet-500 text-white rounded-full hover:bg-violet-600 disabled:opacity-20 disabled:grayscale transition-all shadow-2xl shadow-violet-500/25 active:scale-90"
                >
                  <Send size={30} />
                </button>
              </div>
            </div>
          </footer>

          {/* Feedback Modal */}
          {showFeedbackInput && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-6 z-[100] backdrop-blur-xl animate-in fade-in duration-500">
              <div className="bg-[#1E1B2E] rounded-[3rem] p-12 w-full max-w-2xl shadow-2xl border border-[#2E2A4A]">
                <div className="flex items-center gap-6 mb-8">
                  <div className="p-5 bg-orange-500/15 text-orange-400 rounded-[1.5rem]">
                    <HelpCircle size={40} />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-[#E8E4F0] tracking-tight">
                      哪里没听明白？
                    </h3>
                    <p className="text-xl text-[#9B95A8] mt-2 font-medium">
                      输入你的疑惑，我将为你定制变式题并重新讲解。
                    </p>
                  </div>
                </div>
                <textarea
                  className="w-full border-2 border-[#2E2A4A] bg-[#262240] rounded-[2.5rem] p-8 text-[#E8E4F0] placeholder:text-[#6B6580] focus:ring-4 focus:ring-violet-500/15 focus:bg-[#2E2A4A] focus:border-violet-500/50 outline-none min-h-[200px] text-xl transition-all font-bold"
                  placeholder="例如：我不理解为什么受力分析时忽略了摩擦力..."
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                />
                <div className="flex justify-end gap-5 mt-10">
                  <button
                    onClick={() => setShowFeedbackInput(false)}
                    className="px-10 py-5 text-[#9B95A8] hover:bg-[#262240] rounded-[1.5rem] font-black text-lg transition-all"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => handleSend(undefined, true, false)}
                    className="px-12 py-5 bg-violet-500 text-white rounded-[1.5rem] font-black text-lg shadow-2xl shadow-violet-500/20 active:scale-95 transition-all"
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
