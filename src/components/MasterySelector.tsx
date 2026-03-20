import { cn } from "../lib/utils";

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

interface MasterySelectorProps {
  suggestedLevel: number | null;
  onSelect: (level: number) => void;
  prompt?: string;
}

export function MasterySelector({
  suggestedLevel,
  onSelect,
  prompt,
}: MasterySelectorProps) {
  return (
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
          {prompt || "请评估你的掌握程度："}
        </p>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {MASTERY_BUTTONS.map((btn) => (
          <button
            key={btn.v}
            onClick={() => onSelect(btn.v)}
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
  );
}
