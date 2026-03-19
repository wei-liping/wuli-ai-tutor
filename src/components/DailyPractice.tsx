import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  Award,
  Zap,
  Image as ImageIcon,
  XCircle,
  Upload,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import { cn } from "../lib/utils";
import { callAI } from "../llm";
import { getGradingPrompt } from "../prompts";
import type { Config } from "../llm";
import type { ReviewItem, Attempt, ViewType } from "../types";

interface DailyPracticeProps {
  todayTasks: ReviewItem[];
  config: Config;
  onUpdateMastery: (itemId: string, level: number, attempt?: Attempt) => void;
  onNavigate: (view: ViewType) => void;
}

const MASTERY_BUTTONS = [
  { l: "完全没懂", v: 0, c: "bg-red-500/10 text-red-400 border-red-500/20" },
  {
    l: "有点模糊",
    v: 1,
    c: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  },
  {
    l: "基本掌握",
    v: 2,
    c: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  },
  {
    l: "完全掌握",
    v: 3,
    c: "bg-green-500/10 text-green-400 border-green-500/20",
  },
];

export function DailyPractice({
  todayTasks,
  config,
  onUpdateMastery,
  onNavigate,
}: DailyPracticeProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [answerImage, setAnswerImage] = useState<string | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [gradingResult, setGradingResult] = useState<string | null>(null);
  const [suggestedLevel, setSuggestedLevel] = useState<number | null>(null);
  const [showStandardAnswer, setShowStandardAnswer] = useState(false);

  const currentTask = todayTasks[activeIndex];

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAnswerImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGrade = async () => {
    if (!answerImage || !currentTask) return;
    if (!config.apiKey) {
      alert("请先在设置中填写 API Key");
      onNavigate("settings");
      return;
    }

    setIsGrading(true);
    setGradingResult("");
    setSuggestedLevel(null);

    try {
      const prompt = getGradingPrompt(
        currentTask.variantQuestion,
        currentTask.solution,
      );
      const messages = [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: answerImage } },
          ],
        },
      ];

      let fullResponse = "";
      for await (const chunk of callAI(messages, config)) {
        fullResponse += chunk;
        setGradingResult(fullResponse);
      }

      const levelMatch = fullResponse.match(/LEVEL:\s*(\d)/);
      if (levelMatch) {
        setSuggestedLevel(parseInt(levelMatch[1], 10));
      }
    } catch (err: any) {
      alert("批改失败: " + err.message);
    } finally {
      setIsGrading(false);
    }
  };

  const handleConfirmMastery = (level: number) => {
    if (!currentTask) return;

    const attempt: Attempt = {
      id: Math.random().toString(36).substr(2, 9),
      imageData: answerImage || "",
      aiFeedback: gradingResult || "",
      suggestedLevel: suggestedLevel ?? level,
      finalLevel: level,
      timestamp: Date.now(),
    };

    onUpdateMastery(currentTask.id, level, attempt);

    setAnswerImage(null);
    setGradingResult(null);
    setSuggestedLevel(null);
    setShowStandardAnswer(false);

    if (activeIndex + 1 < todayTasks.length) {
      setTimeout(() => setActiveIndex(activeIndex + 1), 300);
    }
  };

  if (todayTasks.length === 0) {
    return (
      <div className="flex-1 flex flex-col p-6 md:p-12 overflow-y-auto">
        <div className="max-w-4xl mx-auto w-full">
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 animate-in fade-in duration-700">
            <div className="w-32 h-32 bg-green-500/15 rounded-full flex items-center justify-center text-green-400 shadow-inner">
              <Award size={64} />
            </div>
            <div>
              <h3 className="text-3xl font-black text-[#E8E4F0]">
                今日任务已达标！
              </h3>
              <p className="text-[#9B95A8] mt-3 text-lg">
                你已经完成了所有练习任务，去刷刷题库或者探索新知识吧。
              </p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => onNavigate("bank")}
                className="px-8 py-4 bg-violet-500 text-white rounded-2xl font-bold hover:bg-violet-600 shadow-lg shadow-violet-500/20 transition-all"
              >
                去题库闯关
              </button>
              <button
                onClick={() => onNavigate("tutor")}
                className="px-8 py-4 bg-[#1E1B2E] text-violet-400 rounded-2xl font-bold hover:bg-[#262240] border border-violet-500/30 transition-all"
              >
                去获得新知
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hasGradingResult = gradingResult && !isGrading;

  return (
    <div className="flex-1 flex flex-col p-6 md:p-12 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-[#E8E4F0] flex items-center gap-3">
              <Award className="text-yellow-500" />
              每日练习
            </h2>
            <p className="text-[#9B95A8] mt-2">拍照上传你的解答，AI 帮你批改</p>
          </div>
          <div className="text-right">
            <span className="text-4xl font-black text-violet-400">
              {todayTasks.length - activeIndex}
            </span>
            <span className="text-[#6B6580] font-bold ml-2">剩余</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-3 bg-[#2E2A4A] rounded-full overflow-hidden">
          <div
            className="h-full bg-violet-500 transition-all duration-500"
            style={{
              width: `${(activeIndex / todayTasks.length) * 100}%`,
            }}
          />
        </div>

        {/* Question Card */}
        <div className="bg-[#1E1B2E] rounded-[2.5rem] border border-[#2E2A4A] shadow-2xl shadow-black/30 p-10 space-y-6">
          <div className="flex items-center gap-2 text-violet-400 font-bold uppercase tracking-widest text-sm">
            <Zap size={18} /> 第 {activeIndex + 1} / {todayTasks.length} 题
          </div>

          {/* Question */}
          <div className="prose prose-lg prose-invert max-w-none leading-loose">
            <ReactMarkdown
              remarkPlugins={[remarkMath]}
              rehypePlugins={[rehypeKatex]}
            >
              {currentTask?.variantQuestion}
            </ReactMarkdown>
          </div>

          {/* Doubt hint */}
          {currentTask?.doubt && (
            <div className="p-4 bg-orange-500/10 rounded-2xl border border-orange-500/20">
              <span className="text-orange-400 font-bold text-sm block mb-1">
                针对你的疑惑：
              </span>
              <p className="text-orange-300 italic">
                &ldquo;{currentTask.doubt}&rdquo;
              </p>
            </div>
          )}

          {/* Upload Area */}
          {!hasGradingResult && (
            <div className="space-y-4">
              {answerImage ? (
                <div className="relative inline-block">
                  <img
                    src={answerImage}
                    className="max-h-80 rounded-2xl border-2 border-violet-500/30 shadow-xl"
                    alt="你的解答"
                  />
                  <button
                    onClick={() => setAnswerImage(null)}
                    className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors shadow-xl"
                  >
                    <XCircle size={18} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-[#2E2A4A] rounded-2xl cursor-pointer hover:border-violet-500/50 hover:bg-violet-500/5 transition-all group">
                  <div className="flex flex-col items-center gap-3 text-[#6B6580] group-hover:text-violet-400 transition-colors">
                    <Upload size={40} />
                    <span className="font-bold text-lg">
                      拍照上传你的手写解答
                    </span>
                    <span className="text-sm">支持 JPG / PNG 格式</span>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={onImageChange}
                  />
                </label>
              )}

              {/* Submit / Skip buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleGrade}
                  disabled={!answerImage || isGrading}
                  className={cn(
                    "flex-1 py-5 rounded-2xl font-black text-xl transition-all active:scale-95 shadow-xl flex items-center justify-center gap-3",
                    answerImage
                      ? "bg-violet-500 text-white hover:bg-violet-600 shadow-violet-500/20"
                      : "bg-[#2E2A4A] text-[#6B6580] cursor-not-allowed",
                  )}
                >
                  {isGrading ? (
                    <>
                      <Loader2 size={24} className="animate-spin" />
                      AI 批改中...
                    </>
                  ) : (
                    <>
                      <ImageIcon size={24} />
                      提交批改
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setGradingResult(null);
                    setShowStandardAnswer(true);
                  }}
                  className="px-6 py-5 rounded-2xl font-bold text-[#9B95A8] bg-[#262240] hover:bg-[#2E2A4A] transition-all"
                >
                  跳过，直接看答案
                </button>
              </div>
            </div>
          )}

          {/* Grading Result (streaming) */}
          {gradingResult && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="p-6 bg-[#262240] rounded-2xl border border-violet-500/20">
                <div className="flex items-center gap-2 text-green-400 font-bold uppercase tracking-widest text-sm mb-4">
                  <Award size={18} /> AI 批改反馈
                </div>
                <div className="prose prose-lg prose-invert max-w-none leading-loose">
                  <ReactMarkdown
                    remarkPlugins={[remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {gradingResult}
                  </ReactMarkdown>
                </div>
              </div>

              {/* Standard answer toggle */}
              <button
                onClick={() => setShowStandardAnswer(!showStandardAnswer)}
                className="flex items-center gap-2 text-[#9B95A8] hover:text-violet-400 font-bold transition-colors"
              >
                {showStandardAnswer ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
                {showStandardAnswer ? "收起标准解答" : "查看标准解答"}
              </button>
            </div>
          )}

          {/* Standard Answer */}
          {showStandardAnswer && (
            <div className="p-6 bg-[#1A1726] rounded-2xl border border-[#2E2A4A] animate-in fade-in duration-300">
              <div className="flex items-center gap-2 text-violet-400 font-bold text-sm mb-4 uppercase tracking-widest">
                <Award size={16} /> 标准解答
              </div>
              <div className="prose prose-lg prose-invert max-w-none leading-loose">
                <ReactMarkdown
                  remarkPlugins={[remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                >
                  {currentTask?.solution}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {/* Mastery selection -- visible after grading or skip */}
          {(hasGradingResult || showStandardAnswer) && (
            <div className="space-y-4 pt-4 border-t border-[#2E2A4A] animate-in slide-in-from-bottom-4 duration-500">
              {suggestedLevel !== null && (
                <p className="text-sm text-[#9B95A8]">
                  AI 建议掌握等级：
                  <span className="text-violet-400 font-bold ml-1">
                    {MASTERY_BUTTONS[suggestedLevel]?.l}
                  </span>
                  ，你也可以自行调整：
                </p>
              )}
              {!suggestedLevel && suggestedLevel !== 0 && (
                <p className="text-sm text-[#9B95A8]">请评估你的掌握程度：</p>
              )}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {MASTERY_BUTTONS.map((btn) => (
                  <button
                    key={btn.v}
                    onClick={() => handleConfirmMastery(btn.v)}
                    className={cn(
                      "py-4 px-2 rounded-2xl font-bold border transition-all active:scale-90",
                      btn.c,
                      suggestedLevel === btn.v && "ring-2 ring-violet-500",
                    )}
                  >
                    {btn.l}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
