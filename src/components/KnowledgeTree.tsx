import React from 'react';

interface KnowledgeTreeProps {
  masteredTags: string[];
}

export const KnowledgeTree: React.FC<KnowledgeTreeProps> = () => {
  return (
    <div className="relative w-full h-full bg-[#fdfdfb] rounded-[3.5rem] overflow-hidden border-8 border-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center">
      <p className="text-gray-400 font-bold">知识技能树开发中...</p>
    </div>
  );
};
