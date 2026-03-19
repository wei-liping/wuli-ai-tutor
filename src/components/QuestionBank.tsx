import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  Library,
  ChevronRight,
  ChevronLeft,
  Star,
  Upload,
  Loader2,
  Award,
  XCircle,
  Image as ImageIcon,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from "lucide-react";
import { cn } from "../lib/utils";
import { callAI } from "../llm";
import { getGradingPrompt } from "../prompts";
import { QUESTION_BANK } from "../data/bankData";
import { GROUP_INFO } from "../data/treeData";
import type { Config } from "../llm";
import type { ReviewItem, Attempt, BankQuestion, ViewType } from "../types";

interface QuestionBankProps {
  config: Config;
  bankProgress: Record<string, { bestLevel: number; attempts: Attempt[] }>;
  onBankProgressUpdate: (
    questionId: string,
    level: number,
    attempt: Attempt,
  ) => void;
  onAddToReview: (item: ReviewItem) => void;
  onNavigate: (view: ViewType) => void;
}

type BankView = "categories" | "topics" | "question";

const groups = Object.entries(GROUP_INFO);

export function QuestionBank({
  config,
  bankProgress,
  onBankProgressUpdate,
  onAddToReview,
  onNavigate,
}: QuestionBankProps) {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<BankQuestion | null>(
    null,
  );
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [answerImage, setAnswerImage] = useState<string | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [gradingResult, setGradingResult] = useState<string | null>(null);
  const [suggestedLevel, setSuggestedLevel] = useState<number | null>(null);
  const [showStandardAnswer, setShowStandardAnswer] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const bankView: BankView = activeQuestion
    ? "question"
    : activeGroup
      ? "topics"
      : "categories";

  const filteredTopics = activeGroup
    ? QUESTION_BANK.filter((t) => t.groupId === activeGroup)
    : [];

  const getTopicProgress = (topicId: string) => {
    const topic = QUESTION_BANK.find((t) => t.id === topicId);
    if (!topic) return { done: 0, total: 0 };
    const done = topic.questions.filter(
      (q) => bankProgress[q.id] && bankProgress[q.id].bestLevel >= 2,
    ).length;
    return { done, total: topic.questions.length };
  };

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAnswerImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGrade = async () => {
    if (!answerImage || !activeQuestion) return;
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
        activeQuestion.content,
        activeQuestion.solution,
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
    if (!activeQuestion) return;

    const attempt: Attempt = {
      id: Math.random().toString(36).substr(2, 9),
      imageData: answerImage || "",
      aiFeedback: gradingResult || "",
      suggestedLevel: suggestedLevel ?? level,
      finalLevel: level,
      timestamp: Date.now(),
    };

    onBankProgressUpdate(activeQuestion.id, level, attempt);

    if (level <= 1) {
      const reviewItem: ReviewItem = {
        id: `bank-${activeQuestion.id}-${Date.now()}`,
        originalQuestion: activeQuestion.content,
        doubt: level === 0 ? "题库练习：完全没懂" : "题库练习：有点模糊",
        variantQuestion: activeQuestion.content,
        solution: activeQuestion.solution,
        masteryLevel: level,
        nextReviewDate:
          Date.now() + (level === 0 ? 1 : 3) * 24 * 60 * 60 * 1000,
        createdAt: Date.now(),
        source: "bank",
        attempts: [attempt],
      };
      onAddToReview(reviewItem);
    }

    resetQuestionState();
    setActiveQuestion(null);
  };

  const resetQuestionState = () => {
    setAnswerImage(null);
    setGradingResult(null);
    setSuggestedLevel(null);
    setShowStandardAnswer(false);
    setShowHint(false);
  };

  const MASTERY_BUTTONS = [
    {
      l: "完全没懂",
      v: 0,
      c: "bg-red-500/10 text-red-400 border-red-500/20",
    },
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

  return (
    <div className="flex-1 flex flex-col p-6 md:p-12 overflow-y-auto">
      <div className="max-w-5xl mx-auto w-full space-y-8">
        {/* Header with breadcrumb */}
        <div>
          <div className="flex items-center gap-2 text-sm text-[#6B6580] mb-3">
            <button
              onClick={() => {
                resetQuestionState();
                setActiveQuestion(null);
                setActiveGroup(null);
                setActiveTopicId(null);
              }}
              className={cn(
                "hover:text-violet-400 transition-colors",
                bankView === "categories" && "text-violet-400 font-bold",
              )}
            >
              题库闯关
            </button>
            {activeGroup && (
              <>
                <ChevronRight size={14} />
                <button
                  onClick={() => {
                    resetQuestionState();
                    setActiveQuestion(null);
                    setActiveTopicId(null);
                  }}
                  className={cn(
                    "hover:text-violet-400 transition-colors",
                    bankView === "topics" && "text-violet-400 font-bold",
                  )}
                >
                  {GROUP_INFO[activeGroup]?.label}
                </button>
              </>
            )}
            {activeQuestion && (
              <>
                <ChevronRight size={14} />
                <span className="text-violet-400 font-bold">做题</span>
              </>
            )}
          </div>
          <h2 className="text-3xl font-extrabold text-[#E8E4F0] flex items-center gap-3">
            <Library className="text-violet-400" />
            {bankView === "categories"
              ? "题库闯关"
              : bankView === "topics"
                ? GROUP_INFO[activeGroup!]?.label
                : "解题"}
          </h2>
          {bankView === "categories" && (
            <p className="text-[#9B95A8] mt-2">选择知识模块，开始刷题之旅</p>
          )}
        </div>

        {/* Category Grid */}
        {bankView === "categories" && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {groups.map(([key, info]) => {
              const topicsInGroup = QUESTION_BANK.filter(
                (t) => t.groupId === key,
              );
              const totalQ = topicsInGroup.reduce(
                (sum, t) => sum + t.questions.length,
                0,
              );
              const doneQ = topicsInGroup.reduce((sum, t) => {
                return (
                  sum +
                  t.questions.filter(
                    (q) =>
                      bankProgress[q.id] && bankProgress[q.id].bestLevel >= 2,
                  ).length
                );
              }, 0);

              if (totalQ === 0) return null;

              return (
                <button
                  key={key}
                  onClick={() => setActiveGroup(key)}
                  className="p-6 bg-[#1E1B2E] rounded-3xl border border-[#2E2A4A] text-left hover:border-violet-500/50 hover:bg-violet-500/5 transition-all group active:scale-95"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm mb-3"
                    style={{ backgroundColor: info.color + "33" }}
                  >
                    <span style={{ color: info.color }}>{info.label[0]}</span>
                  </div>
                  <h3 className="font-bold text-[#E8E4F0] text-lg mb-1">
                    {info.label}
                  </h3>
                  <p className="text-sm text-[#6B6580]">
                    {doneQ}/{totalQ} 题已完成
                  </p>
                  {totalQ > 0 && (
                    <div className="mt-3 w-full h-1.5 bg-[#2E2A4A] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(doneQ / totalQ) * 100}%`,
                          backgroundColor: info.color,
                        }}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Topic List */}
        {bankView === "topics" && (
          <div className="space-y-4">
            <button
              onClick={() => {
                setActiveGroup(null);
                setActiveTopicId(null);
              }}
              className="flex items-center gap-2 text-[#9B95A8] hover:text-violet-400 font-bold transition-colors mb-2"
            >
              <ChevronLeft size={18} /> 返回分类
            </button>
            {filteredTopics.map((topic) => {
              const { done, total } = getTopicProgress(topic.id);
              return (
                <div
                  key={topic.id}
                  className="bg-[#1E1B2E] rounded-2xl border border-[#2E2A4A] overflow-hidden"
                >
                  <button
                    onClick={() =>
                      setActiveTopicId(
                        activeTopicId === topic.id ? null : topic.id,
                      )
                    }
                    className="w-full p-6 flex items-center justify-between hover:bg-violet-500/5 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-left">
                        <h3 className="font-bold text-[#E8E4F0] text-lg">
                          {topic.name}
                        </h3>
                        <p className="text-sm text-[#6B6580] mt-1">
                          {done}/{total} 已掌握
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-2 bg-[#2E2A4A] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-violet-500 rounded-full transition-all"
                          style={{
                            width: `${total > 0 ? (done / total) * 100 : 0}%`,
                          }}
                        />
                      </div>
                      {activeTopicId === topic.id ? (
                        <ChevronUp size={18} className="text-[#6B6580]" />
                      ) : (
                        <ChevronDown size={18} className="text-[#6B6580]" />
                      )}
                    </div>
                  </button>
                  {activeTopicId === topic.id && (
                    <div className="px-6 pb-6 space-y-3 animate-in fade-in duration-300">
                      {topic.questions.map((q, idx) => {
                        const progress = bankProgress[q.id];
                        const done = progress && progress.bestLevel >= 2;
                        return (
                          <button
                            key={q.id}
                            onClick={() => {
                              resetQuestionState();
                              setActiveQuestion(q);
                            }}
                            className={cn(
                              "w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all hover:bg-violet-500/5 group",
                              done
                                ? "border-green-500/20 bg-green-500/5"
                                : "border-[#2E2A4A]",
                            )}
                          >
                            <div className="flex items-center gap-3">
                              {done ? (
                                <CheckCircle2
                                  size={20}
                                  className="text-green-400"
                                />
                              ) : (
                                <span className="w-5 h-5 rounded-full border-2 border-[#2E2A4A]" />
                              )}
                              <span className="text-[#E8E4F0] font-medium">
                                第 {idx + 1} 题
                              </span>
                              <div className="flex gap-0.5 ml-2">
                                {Array.from({ length: q.difficulty }).map(
                                  (_, i) => (
                                    <Star
                                      key={i}
                                      size={12}
                                      className="text-yellow-500 fill-yellow-500"
                                    />
                                  ),
                                )}
                                {Array.from({
                                  length: 4 - q.difficulty,
                                }).map((_, i) => (
                                  <Star
                                    key={i}
                                    size={12}
                                    className="text-[#2E2A4A]"
                                  />
                                ))}
                              </div>
                            </div>
                            <ChevronRight
                              size={16}
                              className="text-[#6B6580] group-hover:text-violet-400 transition-colors"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Question View */}
        {bankView === "question" && activeQuestion && (
          <div className="space-y-6">
            <button
              onClick={() => {
                resetQuestionState();
                setActiveQuestion(null);
              }}
              className="flex items-center gap-2 text-[#9B95A8] hover:text-violet-400 font-bold transition-colors"
            >
              <ChevronLeft size={18} /> 返回题目列表
            </button>

            <div className="bg-[#1E1B2E] rounded-[2.5rem] border border-[#2E2A4A] shadow-2xl shadow-black/30 p-10 space-y-6">
              {/* Difficulty */}
              <div className="flex items-center gap-3">
                <div className="flex gap-0.5">
                  {Array.from({ length: activeQuestion.difficulty }).map(
                    (_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className="text-yellow-500 fill-yellow-500"
                      />
                    ),
                  )}
                </div>
                <span className="text-[#6B6580] text-sm font-bold">
                  难度{" "}
                  {
                    ["", "基础", "中等", "较难", "挑战"][
                      activeQuestion.difficulty
                    ]
                  }
                </span>
              </div>

              {/* Question content */}
              <div className="prose prose-lg prose-invert max-w-none leading-loose">
                <ReactMarkdown
                  remarkPlugins={[remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                >
                  {activeQuestion.content}
                </ReactMarkdown>
              </div>

              {/* Hints */}
              {activeQuestion.hints.length > 0 && (
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="flex items-center gap-2 text-yellow-500 hover:text-yellow-400 font-bold text-sm transition-colors"
                >
                  <Lightbulb size={16} />
                  {showHint ? "收起提示" : "需要提示？"}
                </button>
              )}
              {showHint && (
                <div className="p-4 bg-yellow-500/10 rounded-2xl border border-yellow-500/20 animate-in fade-in duration-300">
                  <ul className="space-y-2">
                    {activeQuestion.hints.map((h, i) => (
                      <li
                        key={i}
                        className="text-yellow-300 text-sm flex items-start gap-2"
                      >
                        <span className="text-yellow-500 font-bold">
                          {i + 1}.
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Upload Area */}
              {!gradingResult && !showStandardAnswer && (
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
                      onClick={() => setShowStandardAnswer(true)}
                      className="px-6 py-5 rounded-2xl font-bold text-[#9B95A8] bg-[#262240] hover:bg-[#2E2A4A] transition-all"
                    >
                      跳过，直接看答案
                    </button>
                  </div>
                </div>
              )}

              {/* Grading streaming result */}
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

              {/* Standard answer */}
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
                      {activeQuestion.solution}
                    </ReactMarkdown>
                  </div>
                </div>
              )}

              {/* Mastery buttons */}
              {((!isGrading && gradingResult) || showStandardAnswer) && (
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
                  {suggestedLevel === null && (
                    <p className="text-sm text-[#9B95A8]">
                      请评估你的掌握程度（未掌握的题目会加入每日练习）：
                    </p>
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
        )}
      </div>
    </div>
  );
}
