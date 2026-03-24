import React, { useState, useEffect, useRef, useCallback } from "react";
import "katex/dist/katex.min.css";
import { PHYSICS_TUTOR_PROMPT, getStepPrompt } from "./prompts";
import { callAI } from "./llm";
import type { Config } from "./llm";
import { QUESTION_BANK } from "./data/bankData";
import { Sidebar } from "./components/Sidebar";
import { SettingsView } from "./components/SettingsView";
import { TutorView } from "./components/TutorView";
import { DailyPractice } from "./components/DailyPractice";
import { MistakesView } from "./components/MistakesView";
import { QuestionBank } from "./components/QuestionBank";
import { KnowledgeTree } from "./components/KnowledgeTree";
import type {
  Message,
  ChatSession,
  ReviewItem,
  Attempt,
  ViewType,
} from "./types";

function migrateReviewItem(item: any): ReviewItem {
  return {
    ...item,
    source: item.source ?? "tutor",
    attempts: item.attempts ?? [],
  };
}

const MAX_CHAT_SESSIONS = 50;

function extractChatTitle(msgs: Message[]): string {
  const firstUser = msgs.find((m) => m.role === "user");
  if (!firstUser) return "新对话";
  const text =
    firstUser.displayContent ||
    (typeof firstUser.content === "string"
      ? firstUser.content
      : firstUser.content?.[0]?.text);
  if (!text) return "新对话";
  return text.length > 24 ? text.substring(0, 24) + "…" : text;
}

const DATA_SCHEMA_VERSION = "4";
(function migrateDataSchema() {
  if (localStorage.getItem("wuli_ai_data_v") === DATA_SCHEMA_VERSION) return;
  localStorage.removeItem("wuli_ai_mastery");
  localStorage.removeItem("wuli_ai_mastery_v");
  localStorage.removeItem("wuli_ai_bank_progress");
  localStorage.removeItem("wuli_ai_records");
  localStorage.setItem("wuli_ai_data_v", DATA_SCHEMA_VERSION);
  if (typeof window !== "undefined") window.location.reload();
})();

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
  const [stepStuckCount, setStepStuckCount] = useState(0); // 同一知识点卡住次数

  const [learningRecords, setLearningRecords] = useState<ReviewItem[]>(() => {
    const saved = localStorage.getItem("wuli_ai_records");
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return parsed.map(migrateReviewItem);
  });

  const [knowledgeMastery, setKnowledgeMastery] = useState<
    Record<string, number>
  >(() => {
    const saved = localStorage.getItem("wuli_ai_mastery");
    return saved ? JSON.parse(saved) : {};
  });

  const [bankProgress, setBankProgress] = useState<
    Record<string, { bestLevel: number; attempts: Attempt[] }>
  >(() => {
    const saved = localStorage.getItem("wuli_ai_bank_progress");
    return saved ? JSON.parse(saved) : {};
  });

  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("wuli_ai_chat_sessions");
    return saved ? JSON.parse(saved) : [];
  });
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeChatIdRef = useRef<string | null>(null);
  activeChatIdRef.current = activeChatId;

  // Persistence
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
    localStorage.setItem("wuli_ai_bank_progress", JSON.stringify(bankProgress));
  }, [bankProgress]);

  useEffect(() => {
    localStorage.setItem("wuli_ai_chat_sessions", JSON.stringify(chatSessions));
  }, [chatSessions]);

  const syncCurrentSession = useCallback(() => {
    const id = activeChatIdRef.current;
    if (!id) return;
    setChatSessions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              messages,
              title: extractChatTitle(messages) || s.title,
              updatedAt: Date.now(),
            }
          : s,
      ),
    );
  }, [messages]);

  useEffect(() => {
    if (!isTyping && activeChatId && messages.length > 0) {
      syncCurrentSession();
    }
  }, [isTyping, activeChatId, messages.length, syncCurrentSession]);

  useEffect(() => {
    const questionToNodes = new Map<string, string[]>();
    QUESTION_BANK.forEach((topic) => {
      topic.questions.forEach((q) => {
        questionToNodes.set(q.id, topic.knowledgeNodeIds);
      });
    });

    setKnowledgeMastery((prev) => {
      const updated = { ...prev };
      Object.entries(bankProgress).forEach(([questionId, progress]) => {
        const nodeIds = questionToNodes.get(questionId);
        if (nodeIds && progress.bestLevel >= 2) {
          nodeIds.forEach((nodeId) => {
            updated[nodeId] = Math.max(
              updated[nodeId] ?? 0,
              progress.bestLevel,
            );
          });
        }
      });
      return updated;
    });
  }, [learningRecords, bankProgress]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentView]);

  // ── Tutor logic ──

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

    if (!activeChatIdRef.current) {
      const newId = crypto.randomUUID();
      const newSession: ChatSession = {
        id: newId,
        title: "新对话",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setChatSessions((prev) =>
        [newSession, ...prev].slice(0, MAX_CHAT_SESSIONS),
      );
      setActiveChatId(newId);
      activeChatIdRef.current = newId;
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
        content: getStepPrompt(isUnderstood, feedbackText, stepStuckCount),
        displayContent: displayFeedback,
      });

      if (!isUnderstood) {
        generateVariant(textToSend, feedbackText);
        setStepStuckCount((prev) => prev + 1); // 卡住次数 +1
      } else {
        setStepStuckCount(0); // 学生表示懂了，重置计数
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
    const variantPrompt = `你是一个物理教育专家。请针对以下题目和学生的具体疑惑，生成一道针对该薄弱点的变式小题（非完整大题，确保 1-2 分钟内可完成），并给出分步解答。

    【原题背景】：${originalQ}
    【学生疑惑点】：${doubtText}

    请严格按照以下格式输出（不要有任何额外文字）：
    题目：[变式题内容 - 针对薄弱点的小题]
    解答：[分步详细解答]`;

    try {
      const msgs = [{ role: "user", content: variantPrompt }];
      let fullResponse = "";
      for await (const chunk of callAI(msgs, config)) {
        fullResponse += chunk;
      }

      const parts = fullResponse.split("解答：");
      const question = parts[0].replace("题目：", "").trim();
      const solution = parts[1]?.trim() || "暂无详细解答";

      const newItem: ReviewItem = {
        id: crypto.randomUUID(),
        originalQuestion: originalQ,
        doubt: doubtText,
        variantQuestion: question,
        solution: solution,
        masteryLevel: 0,
        nextReviewDate: Date.now(),
        createdAt: Date.now(),
        source: "tutor",
        attempts: [],
      };

      setLearningRecords((prev) => [newItem, ...prev]);
    } catch (e) {
      console.error("生成变式题失败", e);
    }
  };

  // ── Practice mastery update with spaced repetition ──

  const getNextInterval = (item: ReviewItem, level: number): number => {
    const attempts = item.attempts;
    const reviewCount = attempts.length;

    if (level === 0) return 0.5;
    if (level === 1) return 1;

    const recentAttempts = attempts.slice(-5);
    const avgLevel =
      recentAttempts.length > 0
        ? recentAttempts.reduce((sum, a) => sum + a.finalLevel, 0) /
          recentAttempts.length
        : level;
    const easeFactor = Math.max(1.3, 2.5 + (avgLevel - 2) * 0.3);

    if (reviewCount <= 1) return level >= 2 ? 3 : 1;
    if (reviewCount === 2) return level >= 2 ? 7 : 3;

    const prevInterval =
      item.nextReviewDate > item.createdAt
        ? (item.nextReviewDate - Date.now()) / (24 * 60 * 60 * 1000)
        : 7;
    const baseInterval = Math.max(1, Math.abs(prevInterval));

    if (level >= 2) {
      return Math.min(Math.round(baseInterval * easeFactor), 90);
    }
    return level === 1 ? 2 : 0.5;
  };

  const updatePracticeMastery = (
    itemId: string,
    level: number,
    attempt?: Attempt,
  ) => {
    setLearningRecords((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const updatedAttempts = attempt
          ? [...item.attempts, attempt]
          : item.attempts;
        const updatedItem = { ...item, attempts: updatedAttempts };
        const interval = getNextInterval(updatedItem, level);
        return {
          ...updatedItem,
          masteryLevel: level,
          nextReviewDate: Date.now() + interval * 24 * 60 * 60 * 1000,
        };
      }),
    );
  };

  // ── Bank progress update ──

  const handleBankProgressUpdate = (
    questionId: string,
    level: number,
    attempt: Attempt,
  ) => {
    setBankProgress((prev) => {
      const existing = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          bestLevel: Math.max(existing?.bestLevel ?? 0, level),
          attempts: [...(existing?.attempts ?? []), attempt],
        },
      };
    });
  };

  const handleAddToReview = (item: ReviewItem) => {
    setLearningRecords((prev) => [item, ...prev]);
  };

  const handleNewSession = () => {
    syncCurrentSession();
    setActiveChatId(null);
    activeChatIdRef.current = null;
    setMessages([]);
    setInput("");
    setImage(null);
    setShowFeedbackInput(false);
    setFeedbackText("");
    setStepStuckCount(0);
  };

  const switchToSession = (id: string) => {
    if (id === activeChatId) {
      setCurrentView("tutor");
      return;
    }
    syncCurrentSession();
    const session = chatSessions.find((s) => s.id === id);
    if (!session) return;
    setActiveChatId(id);
    activeChatIdRef.current = id;
    setMessages(session.messages);
    setCurrentView("tutor");
    setInput("");
    setImage(null);
    setShowFeedbackInput(false);
    setFeedbackText("");
    setStepStuckCount(0);
  };

  const deleteSession = (id: string) => {
    setChatSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeChatId === id) {
      setActiveChatId(null);
      activeChatIdRef.current = null;
      setMessages([]);
    }
  };

  // ── Image handler ──

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // ── Computed ──

  const todayTasks = learningRecords
    .filter((item) => item.nextReviewDate <= Date.now())
    .slice(0, 10);

  return (
    <div className="flex h-screen w-screen bg-[#13111C] text-[#E8E4F0] font-sans overflow-hidden">
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        sidebarExpanded={sidebarExpanded}
        setSidebarExpanded={setSidebarExpanded}
        onNewSession={handleNewSession}
        chatSessions={chatSessions}
        activeChatId={activeChatId}
        onSelectSession={switchToSession}
        onDeleteSession={deleteSession}
      />

      <main className="flex-1 flex flex-col relative bg-[#13111C] overflow-hidden">
        {currentView === "settings" && (
          <SettingsView
            config={config}
            setConfig={setConfig}
            onSave={() => {
              setCurrentView("tutor");
              alert("配置已保存");
            }}
          />
        )}

        {currentView === "practice" && (
          <DailyPractice
            todayTasks={todayTasks}
            config={config}
            onUpdateMastery={updatePracticeMastery}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === "mistakes" && (
          <MistakesView
            learningRecords={learningRecords}
            onUpdateMastery={updatePracticeMastery}
            onNavigateToTutor={() => setCurrentView("tutor")}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === "bank" && (
          <QuestionBank
            config={config}
            bankProgress={bankProgress}
            onBankProgressUpdate={handleBankProgressUpdate}
            onAddToReview={handleAddToReview}
            onNavigate={setCurrentView}
          />
        )}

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

        {currentView === "tutor" && (
          <TutorView
            messages={messages}
            isTyping={isTyping}
            input={input}
            setInput={setInput}
            image={image}
            setImage={setImage}
            handleSend={handleSend}
            showFeedbackInput={showFeedbackInput}
            setShowFeedbackInput={setShowFeedbackInput}
            feedbackText={feedbackText}
            setFeedbackText={setFeedbackText}
            onImageChange={onImageChange}
            messagesEndRef={messagesEndRef}
          />
        )}
      </main>
    </div>
  );
}
