import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import {
  Settings,
  Send,
  Image as ImageIcon,
  CheckCircle2,
  HelpCircle,
  XCircle,
  Menu,
  ChevronLeft,
  BookOpen,
  Network,
  MessageSquare,
  History,
  BrainCircuit,
  ChevronRight,
  Award,
  Zap,
} from "lucide-react";
import { PHYSICS_TUTOR_PROMPT, getStepPrompt } from "./prompts";
import { callAI } from "./llm";
import type { Config } from "./llm";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { KnowledgeTree } from "./components/KnowledgeTree";
import { DEMO_MASTERY } from "./data/treeData";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Message {
  role: "user" | "assistant" | "system";
  content: any;
  displayContent?: string;
  isStepFinished?: boolean;
}

interface ReviewItem {
  id: string;
  originalQuestion: string;
  doubt: string;
  variantQuestion: string;
  solution: string;
  masteryLevel: number;
  nextReviewDate: number;
  createdAt: number;
}

type ViewType = "tutor" | "records" | "mistakes" | "knowledge" | "settings";

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [config, setConfig] = useState<Config>(() => {
    const saved = localStorage.getItem("wuli_ai_config");
    return saved
      ? JSON.parse(saved)
      : { apiKey: "", baseUrl: "https://api.openai.com/v1", model: "gpt-4o" };
  });

  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [currentView, setCurrentView] = useState<ViewType>("tutor");
  const [isTyping, setIsTyping] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [showFeedbackInput, setShowFeedbackInput] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [learningRecords, setLearningRecords] = useState<ReviewItem[]>(() => {
    const saved = localStorage.getItem("wuli_ai_records");
    return saved ? JSON.parse(saved) : [];
  });
  const [activeReviewIndex, setActiveReviewIndex] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [knowledgeMastery, setKnowledgeMastery] = useState<
    Record<string, number>
  >(() => {
    const saved = localStorage.getItem("wuli_ai_mastery");
    return saved ? JSON.parse(saved) : DEMO_MASTERY;
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem("wuli_ai_config", JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem("wuli_ai_mastery", JSON.stringify(knowledgeMastery));
  }, [knowledgeMastery]);

  useEffect(() => {
    localStorage.setItem("wuli_ai_records", JSON.stringify(learningRecords));
  }, [learningRecords]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentView]);

  const handleSend = async (
    customMessage?: string,
    isFeedback = false,
    isUnderstood = true,
  ) => {
    const textToSend = customMessage || input;
    if (!textToSend && !image && !isFeedback) return;
    if (!config.apiKey && currentView === "tutor") {
      alert("请先在设置中填写 API Key");
      setCurrentView("settings");
      return;
    }

    let newMessages: Message[] = [...messages];

    if (!isFeedback) {
      const userContent: any[] = [{ type: "text", text: textToSend }];
      if (image) {
        userContent.push({ type: "image_url", image_url: { url: image } });
      }
      newMessages.push({
        role: "user",
        content: userContent,
        displayContent: textToSend,
      });
      setInput("");
      setImage(null);
    } else {
      const displayFeedback = isUnderstood
        ? "懂了，请继续讲解下一步。"
        : `没听明白：${feedbackText}`;
      newMessages.push({
        role: "user",
        content: getStepPrompt(isUnderstood, feedbackText),
        displayContent: displayFeedback,
      });

      if (!isUnderstood) {
        generateVariant(textToSend, feedbackText);
      }

      setShowFeedbackInput(false);
      setFeedbackText("");
    }

    setMessages(newMessages);
    setIsTyping(true);

    try {
      const apiMessages = [
        { role: "system", content: PHYSICS_TUTOR_PROMPT },
        ...newMessages.map((m) => ({ role: m.role, content: m.content })),
      ];

      let assistantContent = "";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "", displayContent: "" },
      ]);

      for await (const chunk of callAI(apiMessages, config)) {
        assistantContent += chunk;
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          last.content = assistantContent;
          last.displayContent = assistantContent;
          return updated;
        });
      }

      if (assistantContent.includes("[[FEEDBACK_REQUIRED]]")) {
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          const cleanContent = assistantContent
            .replace("[[FEEDBACK_REQUIRED]]", "")
            .replace("---", "")
            .trim();
          last.content = cleanContent;
          last.displayContent = cleanContent;
          last.isStepFinished = true;
          return updated;
        });
      }
    } catch (err: any) {
      alert("错误: " + err.message);
    } finally {
      setIsTyping(false);
    }
  };

  const generateVariant = async (originalQ: string, doubtText: string) => {
    const variantPrompt = `你是一个物理教育专家。请针对以下题目和学生的具体疑惑，生成一道相同物理模型但情景不同的变式题，并给出分步解答。
    
    【原题背景】：${originalQ}
    【学生疑惑点】：${doubtText}
    
    请严格按照以下格式输出（不要有任何额外文字）：
    题目：[变式题内容]
    解答：[分步详细解答]`;

    try {
      const messages = [{ role: "user", content: variantPrompt }];
      let fullResponse = "";
      for await (const chunk of callAI(messages, config)) {
        fullResponse += chunk;
      }

      const parts = fullResponse.split("解答：");
      const question = parts[0].replace("题目：", "").trim();
      const solution = parts[1]?.trim() || "暂无详细解答";

      const newItem: ReviewItem = {
        id: Math.random().toString(36).substr(2, 9),
        originalQuestion: originalQ,
        doubt: doubtText,
        variantQuestion: question,
        solution: solution,
        masteryLevel: 0,
        nextReviewDate: Date.now(),
        createdAt: Date.now(),
      };

      setLearningRecords((prev) => [newItem, ...prev]);
    } catch (e) {
      console.error("生成变式题失败", e);
    }
  };

  const updateMastery = (itemId: string, level: number) => {
    const intervals = [1, 3, 7, 15];
    const nextDate = Date.now() + intervals[level] * 24 * 60 * 60 * 1000;

    setLearningRecords((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, masteryLevel: level, nextReviewDate: nextDate }
          : item,
      ),
    );

    setShowSolution(false);
    setTimeout(() => {
      const nextPending = todayTasks.findIndex((t) => t.id === itemId) + 1;
      if (nextPending < todayTasks.length) {
        setActiveReviewIndex(nextPending);
      }
    }, 300);
  };

  const todayTasks = learningRecords
    .filter((item) => item.nextReviewDate <= Date.now())
    .slice(0, 10);

  const navItems = [
    { id: "tutor", icon: <MessageSquare size={22} />, label: "获得新知" },
    { id: "records", icon: <History size={22} />, label: "学习记录" },
    { id: "mistakes", icon: <BookOpen size={22} />, label: "错题本" },
    { id: "knowledge", icon: <Network size={22} />, label: "知识技能树" },
  ];

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#13111C] text-[#E8E4F0] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          "bg-[#1A1726] border-r border-[#2E2A4A] flex flex-col transition-all duration-300 ease-in-out z-20",
          sidebarExpanded ? "w-64" : "w-20",
        )}
      >
        <div className="p-6 flex items-center justify-between">
          {sidebarExpanded && (
            <div className="flex items-center gap-2">
              <div className="bg-violet-500 p-1.5 rounded-lg text-white">
                <span className="font-bold text-lg tracking-tighter">悟理</span>
              </div>
              <span className="font-bold text-xl tracking-tight text-[#E8E4F0]">
                WuLi-AI
              </span>
            </div>
          )}
          <button
            onClick={() => setSidebarExpanded(!sidebarExpanded)}
            className="p-2 hover:bg-[#262240] rounded-lg text-[#9B95A8] transition-colors"
          >
            {sidebarExpanded ? <ChevronLeft size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentView(item.id as ViewType);
                setShowSolution(false);
              }}
              className={cn(
                "w-full flex items-center gap-4 px-3 py-3.5 rounded-xl transition-all duration-200",
                currentView === item.id
                  ? "bg-violet-500/15 text-violet-400 font-semibold"
                  : "text-[#9B95A8] hover:bg-[#262240]",
              )}
            >
              <span
                className={cn(
                  currentView === item.id
                    ? "text-violet-400"
                    : "text-[#6B6580]",
                )}
              >
                {item.icon}
              </span>
              {sidebarExpanded && (
                <span className="text-[15px]">{item.label}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="px-3 pb-6 space-y-1">
          <button
            onClick={() => setCurrentView("settings")}
            className={cn(
              "w-full flex items-center gap-4 px-3 py-3.5 rounded-xl transition-all",
              currentView === "settings"
                ? "bg-violet-500/15 text-violet-400 font-semibold"
                : "text-[#9B95A8] hover:bg-[#262240]",
            )}
          >
            <Settings size={22} />
            {sidebarExpanded && <span className="text-[15px]">设置</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative bg-[#13111C] overflow-hidden">
        {/* View: Settings */}
        {currentView === "settings" && (
          <div className="flex-1 overflow-y-auto p-8 md:p-12 max-w-2xl mx-auto w-full">
            <h2 className="text-3xl font-bold mb-8 text-[#E8E4F0]">模型设置</h2>
            <div className="space-y-6 bg-[#1E1B2E] p-8 rounded-3xl border border-[#2E2A4A]">
              {["API Key", "Base URL", "模型名称"].map((label, idx) => (
                <div key={label}>
                  <label className="block text-sm font-semibold text-[#9B95A8] mb-2">
                    {label}
                  </label>
                  <input
                    type={idx === 0 ? "password" : "text"}
                    className="w-full bg-[#262240] border border-[#2E2A4A] rounded-xl p-4 text-[#E8E4F0] placeholder:text-[#6B6580] focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 outline-none transition-all"
                    placeholder={
                      idx === 0
                        ? "sk-..."
                        : idx === 1
                          ? "https://api.openai.com/v1"
                          : "gpt-4o"
                    }
                    value={
                      idx === 0
                        ? config.apiKey
                        : idx === 1
                          ? config.baseUrl
                          : config.model
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (idx === 0) setConfig({ ...config, apiKey: val });
                      else if (idx === 1)
                        setConfig({ ...config, baseUrl: val });
                      else setConfig({ ...config, model: val });
                    }}
                  />
                </div>
              ))}
              <button
                onClick={() => {
                  setCurrentView("tutor");
                  alert("配置已保存");
                }}
                className="w-full bg-violet-500 text-white py-4 rounded-2xl font-bold hover:bg-violet-600 transition-all shadow-lg shadow-violet-500/20 active:scale-95"
              >
                保存并开始学习
              </button>
            </div>
          </div>
        )}

        {/* View: Study Records (Anki Cards) */}
        {currentView === "records" && (
          <div className="flex-1 flex flex-col p-6 md:p-12 overflow-y-auto">
            <div className="max-w-4xl mx-auto w-full space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-extrabold text-[#E8E4F0] flex items-center gap-3">
                    <Award className="text-yellow-500" />
                    今日学习记录
                  </h2>
                  <p className="text-[#9B95A8] mt-2">
                    基于你的疑惑点生成的每日变式训练
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-4xl font-black text-violet-400">
                    {todayTasks.length}
                  </span>
                  <span className="text-[#6B6580] font-bold ml-2">待完成</span>
                </div>
              </div>

              {todayTasks.length > 0 ? (
                <div className="space-y-8">
                  {/* Progress Bar */}
                  <div className="w-full h-3 bg-[#2E2A4A] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-500 transition-all duration-500"
                      style={{
                        width: `${((todayTasks.length - activeReviewIndex) / todayTasks.length) * 100}%`,
                      }}
                    />
                  </div>

                  {/* Anki Card */}
                  <div className="relative min-h-[500px] w-full group">
                    <div
                      className={cn(
                        "absolute inset-0 bg-[#1E1B2E] rounded-[2.5rem] border border-[#2E2A4A] shadow-2xl shadow-black/30 p-10 transition-all duration-700 flex flex-col justify-between overflow-y-auto",
                        showSolution
                          ? "opacity-0 scale-95 pointer-events-none rotate-y-180"
                          : "opacity-100 scale-100",
                      )}
                    >
                      <div className="space-y-6">
                        <div className="flex items-center gap-2 text-violet-400 font-bold uppercase tracking-widest text-sm">
                          <Zap size={18} /> 今日挑战
                        </div>
                        <h3 className="text-2xl font-bold text-[#E8E4F0] leading-relaxed">
                          {todayTasks[activeReviewIndex]?.variantQuestion}
                        </h3>
                        <div className="p-4 bg-orange-500/10 rounded-2xl border border-orange-500/20">
                          <span className="text-orange-400 font-bold text-sm block mb-1">
                            针对你的疑惑：
                          </span>
                          <p className="text-orange-300 italic">
                            "{todayTasks[activeReviewIndex]?.doubt}"
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowSolution(true)}
                        className="w-full py-5 bg-violet-500 text-white rounded-2xl font-black text-xl hover:bg-violet-600 transition-all active:scale-95 shadow-xl shadow-violet-500/20"
                      >
                        查看分步解答
                      </button>
                    </div>

                    <div
                      className={cn(
                        "absolute inset-0 bg-[#1E1B2E] rounded-[2.5rem] border-2 border-violet-500/20 shadow-2xl shadow-black/30 p-10 transition-all duration-700 flex flex-col justify-between overflow-y-auto",
                        showSolution
                          ? "opacity-100 scale-100"
                          : "opacity-0 scale-95 pointer-events-none -rotate-y-180",
                      )}
                    >
                      <div className="space-y-6">
                        <div className="flex items-center gap-2 text-green-400 font-bold uppercase tracking-widest text-sm">
                          <Award size={18} /> 详细解析
                        </div>
                        <div className="prose prose-lg prose-invert max-w-none leading-loose">
                          <ReactMarkdown
                            remarkPlugins={[remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                          >
                            {todayTasks[activeReviewIndex]?.solution}
                          </ReactMarkdown>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
                        {[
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
                            l: "太简单了",
                            v: 3,
                            c: "bg-green-500/10 text-green-400 border-green-500/20",
                          },
                        ].map((btn) => (
                          <button
                            key={btn.v}
                            onClick={() =>
                              updateMastery(
                                todayTasks[activeReviewIndex].id,
                                btn.v,
                              )
                            }
                            className={cn(
                              "py-4 px-2 rounded-2xl font-bold border transition-all active:scale-90",
                              btn.c,
                            )}
                          >
                            {btn.l}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 animate-in fade-in duration-700">
                  <div className="w-32 h-32 bg-green-500/15 rounded-full flex items-center justify-center text-green-400 shadow-inner">
                    <Award size={64} />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-[#E8E4F0]">
                      今日任务已达标！
                    </h3>
                    <p className="text-[#9B95A8] mt-3 text-lg">
                      你已经完成了所有复习任务，去"获得新知"探索更多物理奥秘吧。
                    </p>
                  </div>
                  <button
                    onClick={() => setCurrentView("tutor")}
                    className="px-8 py-4 bg-violet-500 text-white rounded-2xl font-bold hover:bg-violet-600 shadow-lg shadow-violet-500/20 transition-all"
                  >
                    去获得新知识
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* View: Mistake Book (Placeholder) */}
        {currentView === "mistakes" && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
            <div className="p-8 bg-violet-500/15 rounded-[2.5rem] text-violet-400 rotate-3">
              <BookOpen size={64} />
            </div>
            <div>
              <h2 className="text-3xl font-black text-[#E8E4F0]">错题本</h2>
              <p className="text-[#9B95A8] max-w-md mt-4 text-lg">
                正在根据你的复习数据绘制个性化图谱，敬请期待。
              </p>
            </div>
            <button
              onClick={() => setCurrentView("tutor")}
              className="px-8 py-4 bg-violet-500 text-white rounded-2xl font-bold hover:bg-violet-600 transition-all"
            >
              返回主页
            </button>
          </div>
        )}

        {/* View: Knowledge Tree */}
        {currentView === "knowledge" && (
          <div className="flex-1 overflow-hidden">
            <KnowledgeTree
              masteryMap={knowledgeMastery}
              onNavigateToTutor={(topic) => {
                setCurrentView("tutor");
                setInput(`请教我关于「${topic}」的知识`);
              }}
            />
          </div>
        )}

        {/* View: Physics Tutor (Chat) */}
        {currentView === "tutor" && (
          <>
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
                      {msg.role === "user" ? (
                        <div className="space-y-4">
                          <p className="font-medium">
                            {msg.displayContent ||
                              (typeof msg.content === "string"
                                ? msg.content
                                : (msg.content as any)[0].text)}
                          </p>
                          {Array.isArray(msg.content) &&
                            msg.content.length > 1 && (
                              <div className="relative group/img">
                                <img
                                  src={msg.content[1].image_url.url}
                                  alt="Uploaded"
                                  className="max-w-md rounded-[2rem] mt-4 border-4 border-white/20 shadow-2xl group-hover/img:scale-[1.02] transition-transform duration-500"
                                />
                              </div>
                            )}
                        </div>
                      ) : (
                        <ReactMarkdown
                          remarkPlugins={[remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {msg.displayContent || msg.content}
                        </ReactMarkdown>
                      )}
                    </div>
                    {msg.role === "assistant" &&
                      msg.isStepFinished &&
                      i === messages.length - 1 &&
                      !isTyping && (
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

            {/* Input Footer */}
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
          </>
        )}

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
      </main>
    </div>
  );
}
