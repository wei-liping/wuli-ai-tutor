import { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Filter,
  Trophy,
  AlertCircle,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { cn } from "../lib/utils";
import type { ReviewItem, Attempt, ViewType } from "../types";

interface MistakesViewProps {
  learningRecords: ReviewItem[];
  onUpdateMastery: (itemId: string, level: number, attempt?: Attempt) => void;
  onNavigateToTutor: () => void;
  onNavigate: (view: ViewType) => void;
}

type SourceFilter = "all" | "tutor" | "bank";
type MasteryFilter = "all" | "low" | "mid" | "high";
type SortMode = "newest" | "oldest" | "mastery";

const SOURCE_OPTIONS: { value: SourceFilter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "tutor", label: "答疑" },
  { value: "bank", label: "题库" },
];

const MASTERY_OPTIONS: { value: MasteryFilter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "low", label: "未掌握" },
  { value: "mid", label: "掌握中" },
  { value: "high", label: "已掌握" },
];

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: "newest", label: "最新优先" },
  { value: "oldest", label: "最早优先" },
  { value: "mastery", label: "按掌握度" },
];

function getMasteryBadge(level: number) {
  if (level <= 0)
    return {
      label: "未掌握",
      cls: "bg-red-500/15 text-red-400 border-red-500/25",
    };
  if (level === 1)
    return {
      label: "初识",
      cls: "bg-orange-500/15 text-orange-400 border-orange-500/25",
    };
  if (level === 2)
    return {
      label: "掌握中",
      cls: "bg-violet-500/15 text-violet-400 border-violet-500/25",
    };
  return {
    label: "已掌握",
    cls: "bg-green-500/15 text-green-400 border-green-500/25",
  };
}

function getSourceLabel(source: ReviewItem["source"]) {
  switch (source) {
    case "tutor":
      return "答疑";
    case "bank":
      return "题库";
    case "mistakes":
      return "错题";
  }
}

function getRelativeDate(ts: number): string {
  const now = Date.now();
  const diff = ts - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days <= 0) return "今天到期";
  if (days === 1) return "明天到期";
  return `${days}天后`;
}

function isDueToday(ts: number): boolean {
  const now = new Date();
  const target = new Date(ts);
  return (
    target.getFullYear() <= now.getFullYear() &&
    target.getMonth() <= now.getMonth() &&
    target.getDate() <= now.getDate()
  );
}

export function MistakesView({
  learningRecords,
  onUpdateMastery: _onUpdateMastery,
  onNavigateToTutor,
  onNavigate,
}: MistakesViewProps) {
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const stats = useMemo(() => {
    const total = learningRecords.length;
    const mastery = [0, 0, 0, 0];
    let dueToday = 0;
    for (const r of learningRecords) {
      const lvl = Math.max(0, Math.min(3, r.masteryLevel));
      mastery[lvl]++;
      if (isDueToday(r.nextReviewDate)) dueToday++;
    }
    return { total, mastery, dueToday };
  }, [learningRecords]);

  const filtered = useMemo(() => {
    let list = [...learningRecords];

    if (sourceFilter !== "all") {
      list = list.filter((r) => r.source === sourceFilter);
    }

    if (masteryFilter === "low") list = list.filter((r) => r.masteryLevel <= 1);
    else if (masteryFilter === "mid")
      list = list.filter((r) => r.masteryLevel === 2);
    else if (masteryFilter === "high")
      list = list.filter((r) => r.masteryLevel >= 3);

    if (sortMode === "newest") list.sort((a, b) => b.createdAt - a.createdAt);
    else if (sortMode === "oldest")
      list.sort((a, b) => a.createdAt - b.createdAt);
    else list.sort((a, b) => a.masteryLevel - b.masteryLevel);

    return list;
  }, [learningRecords, sourceFilter, masteryFilter, sortMode]);

  if (learningRecords.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
        <div className="p-8 bg-violet-500/15 rounded-[2.5rem] text-violet-400 rotate-3">
          <BookOpen size={64} />
        </div>
        <div>
          <h2 className="text-3xl font-black text-[#E8E4F0]">错题本空空如也</h2>
          <p className="text-[#9B95A8] max-w-md mt-4 text-lg">
            还没有任何复习记录。去和 AI 老师答疑或刷题库，错题会自动收录到这里。
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onNavigateToTutor}
            className="px-8 py-4 bg-violet-500 text-white rounded-2xl font-bold hover:bg-violet-600 transition-all"
          >
            去答疑
          </button>
          <button
            onClick={() => onNavigate("bank")}
            className="px-8 py-4 bg-[#262240] text-[#E8E4F0] rounded-2xl font-bold hover:bg-[#2E2A4A] transition-all border border-[#2E2A4A]"
          >
            去刷题
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Stats Header */}
      <div className="p-6 pb-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-[#E8E4F0] flex items-center gap-2">
            <BookOpen size={24} className="text-violet-400" />
            错题本
          </h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "p-2.5 rounded-xl transition-all",
              showFilters
                ? "bg-violet-500/20 text-violet-400"
                : "bg-[#262240] text-[#9B95A8] hover:text-[#E8E4F0]",
            )}
          >
            <Filter size={18} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#1E1B2E] rounded-2xl p-4 border border-[#2E2A4A]">
            <div className="text-2xl font-black text-[#E8E4F0]">
              {stats.total}
            </div>
            <div className="text-xs text-[#6B6580] mt-1">总记录</div>
          </div>
          <div className="bg-[#1E1B2E] rounded-2xl p-4 border border-[#2E2A4A]">
            <div className="text-2xl font-black text-violet-400">
              {stats.dueToday}
            </div>
            <div className="text-xs text-[#6B6580] mt-1">今日待复习</div>
          </div>
          <div className="bg-[#1E1B2E] rounded-2xl p-4 border border-[#2E2A4A]">
            <div className="text-2xl font-black text-green-400">
              {stats.mastery[3]}
            </div>
            <div className="text-xs text-[#6B6580] mt-1">已掌握</div>
          </div>
        </div>

        {/* Mastery distribution bar */}
        {stats.total > 0 && (
          <div className="space-y-2">
            <div className="flex gap-1 h-2 rounded-full overflow-hidden bg-[#262240]">
              {stats.mastery[0] > 0 && (
                <div
                  className="bg-red-500 rounded-full"
                  style={{
                    width: `${(stats.mastery[0] / stats.total) * 100}%`,
                  }}
                />
              )}
              {stats.mastery[1] > 0 && (
                <div
                  className="bg-orange-500 rounded-full"
                  style={{
                    width: `${(stats.mastery[1] / stats.total) * 100}%`,
                  }}
                />
              )}
              {stats.mastery[2] > 0 && (
                <div
                  className="bg-violet-500 rounded-full"
                  style={{
                    width: `${(stats.mastery[2] / stats.total) * 100}%`,
                  }}
                />
              )}
              {stats.mastery[3] > 0 && (
                <div
                  className="bg-green-500 rounded-full"
                  style={{
                    width: `${(stats.mastery[3] / stats.total) * 100}%`,
                  }}
                />
              )}
            </div>
            <div className="flex justify-between text-[10px] text-[#6B6580]">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                未掌握 {stats.mastery[0]}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-orange-500 inline-block" />
                初识 {stats.mastery[1]}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-violet-500 inline-block" />
                掌握中 {stats.mastery[2]}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                已掌握 {stats.mastery[3]}
              </span>
            </div>
          </div>
        )}

        {/* Filter / Sort Controls */}
        {showFilters && (
          <div className="space-y-3 bg-[#1E1B2E] rounded-2xl p-4 border border-[#2E2A4A]">
            <FilterRow
              label="来源"
              options={SOURCE_OPTIONS}
              value={sourceFilter}
              onChange={(v) => setSourceFilter(v as SourceFilter)}
            />
            <FilterRow
              label="掌握"
              options={MASTERY_OPTIONS}
              value={masteryFilter}
              onChange={(v) => setMasteryFilter(v as MasteryFilter)}
            />
            <FilterRow
              label="排序"
              options={SORT_OPTIONS}
              value={sortMode}
              onChange={(v) => setSortMode(v as SortMode)}
            />
          </div>
        )}
      </div>

      {/* Card List */}
      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-[#6B6580]">
            <AlertCircle size={32} className="mx-auto mb-3 opacity-50" />
            <p>当前筛选条件下没有记录</p>
          </div>
        ) : (
          filtered.map((item) => (
            <ReviewCard
              key={item.id}
              item={item}
              expanded={expandedId === item.id}
              onToggle={() =>
                setExpandedId(expandedId === item.id ? null : item.id)
              }
            />
          ))
        )}
      </div>
    </div>
  );
}

/* ─── Sub-components ─── */

function FilterRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[#6B6580] w-8 shrink-0">{label}</span>
      <div className="flex gap-1.5 flex-wrap">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-medium transition-all",
              value === opt.value
                ? "bg-violet-500/20 text-violet-400 border border-violet-500/30"
                : "bg-[#262240] text-[#9B95A8] border border-transparent hover:text-[#E8E4F0]",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ReviewCard({
  item,
  expanded,
  onToggle,
}: {
  item: ReviewItem;
  expanded: boolean;
  onToggle: () => void;
}) {
  const badge = getMasteryBadge(item.masteryLevel);
  const due = getRelativeDate(item.nextReviewDate);
  const isDue = isDueToday(item.nextReviewDate);

  return (
    <div className="bg-[#1E1B2E] rounded-2xl border border-[#2E2A4A] overflow-hidden transition-all">
      {/* Card header - always visible */}
      <button
        onClick={onToggle}
        className="w-full text-left p-4 flex flex-col gap-3"
      >
        {/* Top row: badges + meta */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                "px-2 py-0.5 rounded-md text-[10px] font-bold border",
                badge.cls,
              )}
            >
              {badge.label}
            </span>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#262240] text-[#9B95A8] border border-[#2E2A4A]">
              {getSourceLabel(item.source)}
            </span>
            {item.attempts.length > 0 && (
              <span className="text-[10px] text-[#6B6580] flex items-center gap-1">
                <Trophy size={10} />
                {item.attempts.length}次尝试
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-[10px] flex items-center gap-1",
                isDue ? "text-orange-400" : "text-[#6B6580]",
              )}
            >
              <Clock size={10} />
              {due}
            </span>
            {expanded ? (
              <ChevronUp size={14} className="text-[#6B6580]" />
            ) : (
              <ChevronDown size={14} className="text-[#6B6580]" />
            )}
          </div>
        </div>

        {/* Variant question preview */}
        <div className="text-sm text-[#E8E4F0] line-clamp-3 leading-relaxed prose-invert">
          <ReactMarkdown
            remarkPlugins={[remarkMath]}
            rehypePlugins={[rehypeKatex]}
          >
            {item.variantQuestion}
          </ReactMarkdown>
        </div>

        {/* Doubt point */}
        {item.doubt && (
          <div className="flex items-start gap-1.5 text-xs text-[#9B95A8]">
            <AlertCircle
              size={12}
              className="mt-0.5 shrink-0 text-violet-400"
            />
            <span className="line-clamp-1">{item.doubt}</span>
          </div>
        )}
      </button>

      {/* Expanded solution */}
      {expanded && (
        <div className="border-t border-[#2E2A4A]">
          <div className="p-4 space-y-4">
            {/* Original question */}
            {item.originalQuestion && (
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-[#6B6580] uppercase tracking-wider flex items-center gap-1">
                  <Sparkles size={10} />
                  原始题目
                </div>
                <div className="text-sm text-[#9B95A8] leading-relaxed prose-invert">
                  <ReactMarkdown
                    remarkPlugins={[remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {item.originalQuestion}
                  </ReactMarkdown>
                </div>
              </div>
            )}

            {/* Solution */}
            <div className="space-y-1">
              <div className="text-[10px] font-bold text-[#6B6580] uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 size={10} />
                解题过程
              </div>
              <div className="text-sm text-[#E8E4F0] leading-relaxed bg-[#262240] rounded-xl p-3 prose-invert">
                <ReactMarkdown
                  remarkPlugins={[remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                >
                  {item.solution}
                </ReactMarkdown>
              </div>
            </div>

            {/* Attempt history */}
            {item.attempts.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-[#6B6580] uppercase tracking-wider">
                  练习记录
                </div>
                <div className="space-y-2">
                  {item.attempts.map((a, i) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between text-xs bg-[#262240] rounded-xl px-3 py-2"
                    >
                      <span className="text-[#9B95A8]">
                        第{i + 1}次 ·{" "}
                        {new Date(a.timestamp).toLocaleDateString("zh-CN")}
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-md font-bold border",
                          getMasteryBadge(a.finalLevel).cls,
                        )}
                      >
                        {getMasteryBadge(a.finalLevel).label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Delete placeholder */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="text-[10px] text-red-400/60 hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-500/10"
              >
                删除记录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
