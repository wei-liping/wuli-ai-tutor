import React from "react";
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
} from "lucide-react";
import { cn } from "../lib/utils";
import type { ViewType } from "../types";

interface SidebarProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  sidebarExpanded: boolean;
  setSidebarExpanded: (v: boolean) => void;
  onViewChange?: () => void;
  onNewSession?: () => void;
}

const navItems: { id: ViewType; icon: React.ReactNode; label: string }[] = [
  { id: "tutor", icon: <MessageSquare size={22} />, label: "获得新知" },
  { id: "bank", icon: <Library size={22} />, label: "题库闯关" },
  { id: "practice", icon: <CalendarCheck size={22} />, label: "每日练习" },
  { id: "mistakes", icon: <BookOpen size={22} />, label: "错题本" },
  { id: "knowledge", icon: <Network size={22} />, label: "知识技能树" },
];

export function Sidebar({
  currentView,
  setCurrentView,
  sidebarExpanded,
  setSidebarExpanded,
  onViewChange,
  onNewSession,
}: SidebarProps) {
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

      <nav className="flex-1 px-3 space-y-1">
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
