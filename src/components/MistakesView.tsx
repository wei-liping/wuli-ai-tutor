import { BookOpen } from "lucide-react";

interface MistakesViewProps {
  onNavigateToTutor: () => void;
}

export function MistakesView({ onNavigateToTutor }: MistakesViewProps) {
  return (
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
        onClick={onNavigateToTutor}
        className="px-8 py-4 bg-violet-500 text-white rounded-2xl font-bold hover:bg-violet-600 transition-all"
      >
        返回主页
      </button>
    </div>
  );
}
