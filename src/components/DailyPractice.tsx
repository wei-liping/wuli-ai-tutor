import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Award, Zap } from "lucide-react";
import type { Config } from "../llm";
import type { ReviewItem, Attempt, ViewType } from "../types";
import { GradingPanel } from "./GradingPanel";
import { MasterySelector } from "./MasterySelector";

interface DailyPracticeProps {
  todayTasks: ReviewItem[];
  config: Config;
  onUpdateMastery: (itemId: string, level: number, attempt?: Attempt) => void;
  onNavigate: (view: ViewType) => void;
}

export function DailyPractice({
  todayTasks,
  config,
  onUpdateMastery,
  onNavigate,
}: DailyPracticeProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [gradingDone, setGradingDone] = useState(false);
  const [lastSuggestedLevel, setLastSuggestedLevel] = useState<number | null>(
    null,
  );
  const [lastImageData, setLastImageData] = useState<string>("");
  const [lastGradingResult, setLastGradingResult] = useState<string>("");
  const [showAnswer, setShowAnswer] = useState(false);

  const currentTask = todayTasks[activeIndex];

  const handleGradingComplete = (
    result: string,
    suggestedLevel: number | null,
    imageData: string,
  ) => {
    setGradingDone(true);
    setLastSuggestedLevel(suggestedLevel);
    setLastImageData(imageData);
    setLastGradingResult(result);
  };

  const handleConfirmMastery = (level: number) => {
    if (!currentTask) return;

    const attempt: Attempt = {
      id: Math.random().toString(36).substr(2, 9),
      imageData: lastImageData,
      aiFeedback: lastGradingResult,
      suggestedLevel: lastSuggestedLevel ?? level,
      finalLevel: level,
      timestamp: Date.now(),
    };

    onUpdateMastery(currentTask.id, level, attempt);

    setGradingDone(false);
    setLastSuggestedLevel(null);
    setLastImageData("");
    setLastGradingResult("");
    setShowAnswer(false);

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

          {/* Grading Panel */}
          {currentTask && (
            <GradingPanel
              key={currentTask.id}
              questionContent={currentTask.variantQuestion}
              solution={currentTask.solution}
              config={config}
              onGradingComplete={handleGradingComplete}
              onNavigateToSettings={() => onNavigate("settings")}
              onShowAnswer={() => setShowAnswer(true)}
            />
          )}

          {/* Mastery selection -- visible after grading or skip */}
          {(gradingDone || showAnswer) && (
            <MasterySelector
              suggestedLevel={lastSuggestedLevel}
              onSelect={handleConfirmMastery}
            />
          )}
        </div>
      </div>
    </div>
  );
}
