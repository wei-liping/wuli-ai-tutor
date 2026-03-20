import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  Award,
  Image as ImageIcon,
  XCircle,
  Upload,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "../lib/utils";
import { callAI } from "../llm";
import { getGradingPrompt } from "../prompts";
import type { Config } from "../llm";

interface GradingPanelProps {
  questionContent: string;
  solution: string;
  config: Config;
  onGradingComplete: (
    result: string,
    suggestedLevel: number | null,
    imageData: string,
  ) => void;
  onNavigateToSettings: () => void;
  onShowAnswer?: () => void;
}

export function GradingPanel({
  questionContent,
  solution,
  config,
  onGradingComplete,
  onNavigateToSettings,
  onShowAnswer,
}: GradingPanelProps) {
  const [answerImage, setAnswerImage] = useState<string | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [gradingResult, setGradingResult] = useState<string | null>(null);
  const [suggestedLevel, setSuggestedLevel] = useState<number | null>(null);
  const [showStandardAnswer, setShowStandardAnswer] = useState(false);

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAnswerImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGrade = async () => {
    if (!answerImage) return;
    if (!config.apiKey) {
      alert("请先在设置中填写 API Key");
      onNavigateToSettings();
      return;
    }

    setIsGrading(true);
    setGradingResult("");
    setSuggestedLevel(null);

    try {
      const prompt = getGradingPrompt(questionContent, solution);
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
      const level = levelMatch ? parseInt(levelMatch[1], 10) : null;
      setSuggestedLevel(level);
      onGradingComplete(fullResponse, level, answerImage);
    } catch (err: any) {
      alert("批改失败: " + err.message);
    } finally {
      setIsGrading(false);
    }
  };

  const hasGradingResult = gradingResult && !isGrading;

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {!hasGradingResult && !showStandardAnswer && (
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
                <span className="font-bold text-lg">拍照上传你的手写解答</span>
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
                setShowStandardAnswer(true);
                onShowAnswer?.();
              }}
              className="px-6 py-5 rounded-2xl font-bold text-[#9B95A8] bg-[#262240] hover:bg-[#2E2A4A] transition-all"
            >
              跳过，直接看答案
            </button>
          </div>
        </div>
      )}

      {/* Grading Result */}
      {gradingResult && (
        <div className="space-y-4 animate-in fade-in duration-500">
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
              {solution}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}

GradingPanel.displayName = "GradingPanel";
