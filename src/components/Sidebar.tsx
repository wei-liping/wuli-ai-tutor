import React, { useState } from "react";
import {
  Settings,
  Menu,
  ChevronLeft,
  BookOpen,
  Network,
  MessageSquare,
  CalendarCheck,
  Library,
  PlusCircle,
  ChevronDown,
  Trash2,
} from "lucide-react";
import { cn } from "../lib/utils";
import type { ViewType } from "../types";
import type { ChatSession } from "../types";

interface SidebarProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  sidebarExpanded: boolean;
  setSidebarExpanded: (v: boolean) => void;
  onViewChange?: () => void;
  onNewSession?: () => void;
  chatSessions?: ChatSession[];
  activeChatId?: string | null;
  onSelectSession?: (id: string) => void;
  onDeleteSession?: (id: string) => void;
}

const navItems: { id: ViewType; icon: React.ReactNode; label: string }[] = [
  { id: "bank", icon: <Library size={22} />, label: "题库闯关" },
  { id: "practice", icon: <CalendarCheck size={22} />, label: "每日练习" },
  { id: "mistakes", icon: <BookOpen size={22} />, label: "错题本" },
  { id: "knowledge", icon: <Network size={22} />, label: "知识技能树" },
];

function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (isToday)
    return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday =
    d.getFullYear() === yesterday.getFullYear() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getDate() === yesterday.getDate();
  if (isYesterday) return "昨天";
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function Sidebar({
  currentView,
  setCurrentView,
  sidebarExpanded,
  setSidebarExpanded,
  onViewChange,
  onNewSession,
  chatSessions = [],
  activeChatId,
  onSelectSession,
  onDeleteSession,
}: SidebarProps) {
  const [tutorExpanded, setTutorExpanded] = useState(true);
  const isTutorActive =
    currentView === "tutor" ||
    (tutorExpanded && chatSessions.some((s) => s.id === activeChatId));

  return (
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

      {onNewSession && (
        <div className="px-3 mb-2">
          <button
            onClick={onNewSession}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-violet-500/15 text-violet-400 hover:bg-violet-500/25 transition-all font-semibold",
              !sidebarExpanded && "justify-center",
            )}
          >
            <PlusCircle size={20} />
            {sidebarExpanded && <span className="text-[15px]">新对话</span>}
          </button>
        </div>
      )}

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {/* 获得新知 — collapsible with chat history */}
        <div>
          <button
            onClick={() => {
              if (sidebarExpanded) {
                setTutorExpanded(!tutorExpanded);
              }
              setCurrentView("tutor");
              onViewChange?.();
            }}
            className={cn(
              "w-full flex items-center gap-4 px-3 py-3.5 rounded-xl transition-all duration-200",
              isTutorActive
                ? "bg-violet-500/15 text-violet-400 font-semibold"
                : "text-[#9B95A8] hover:bg-[#262240]",
            )}
          >
            <span
              className={cn(
                isTutorActive ? "text-violet-400" : "text-[#6B6580]",
              )}
            >
              <MessageSquare size={22} />
            </span>
            {sidebarExpanded && (
              <>
                <span className="text-[15px] flex-1 text-left">获得新知</span>
                {chatSessions.length > 0 && (
                  <ChevronDown
                    size={14}
                    className={cn(
                      "text-[#6B6580] transition-transform duration-200",
                      !tutorExpanded && "-rotate-90",
                    )}
                  />
                )}
              </>
            )}
          </button>

          {/* Chat history list */}
          {sidebarExpanded && tutorExpanded && chatSessions.length > 0 && (
            <div className="ml-4 pl-4 border-l border-[#2E2A4A] mt-1 space-y-0.5 max-h-[40vh] overflow-y-auto scrollbar-thin">
              {chatSessions.map((session) => (
                <div
                  key={session.id}
                  className={cn(
                    "group flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-150 cursor-pointer",
                    session.id === activeChatId
                      ? "bg-violet-500/10 text-violet-300"
                      : "text-[#9B95A8] hover:bg-[#262240] hover:text-[#C8C4D0]",
                  )}
                  onClick={() => onSelectSession?.(session.id)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] truncate leading-snug">
                      {session.title}
                    </p>
                    <p className="text-[11px] text-[#6B6580] mt-0.5">
                      {formatTime(session.updatedAt)}
                    </p>
                  </div>
                  {onDeleteSession && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 hover:text-red-400 rounded transition-all flex-shrink-0"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Other nav items */}
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setCurrentView(item.id);
              onViewChange?.();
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
                currentView === item.id ? "text-violet-400" : "text-[#6B6580]",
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
  );
}
