import React from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { motion } from 'framer-motion';
import { PHYSICS_FOREST } from '../data/treeData';
import type { TreeNode } from '../data/treeData';
import { ZoomIn, ZoomOut, Maximize, Trees, Cloud, Wind } from 'lucide-react';

interface KnowledgeTreeProps {
  masteredTags: string[];
}

// 模拟手绘感的 Blob 形状路径生成器
const getBlobPath = (size: number) => {
  const r = size / 2;
  const v = r * 0.15; // 波动范围
  return `M ${-r} 0 
          C ${-r} ${-r-v}, ${r} ${-r-v}, ${r} 0
          S ${r+v} ${r+v}, 0 ${r}
          S ${-r-v} ${r}, ${-r} 0 Z`;
};

export const KnowledgeTree: React.FC<KnowledgeTreeProps> = ({ masteredTags }) => {
  
  const isMastered = (node: TreeNode) => {
    return node.tags.some(tag => masteredTags.some(mt => mt.includes(tag) || tag.includes(mt)));
  };

  const renderConnection = (node: TreeNode) => {
    if (!node.parent) return null;
    const parent = PHYSICS_FOREST.find(n => n.id === node.parent);
    if (!parent) return null;

    const mastered = isMastered(node);
    
    return (
      <motion.path
        key={`conn-${node.id}`}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.4 }}
        transition={{ duration: 2, delay: Math.random() }}
        d={`M ${node.x} ${node.y} Q ${(node.x + parent.x) / 2} ${node.y + 20}, ${parent.x} ${parent.y}`}
        fill="none"
        stroke={mastered ? '#10b981' : '#cbd5e1'}
        strokeWidth={mastered ? 5 : 2}
        strokeLinecap="round"
      />
    );
  };

  return (
    <div className="relative w-full h-full bg-[#fdfdfb] rounded-[3.5rem] overflow-hidden border-8 border-white shadow-[0_20px_50px_rgba(0,0,0,0.1)]">
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-20 left-20"><Cloud size={100} className="text-blue-100" /></div>
        <div className="absolute bottom-40 right-40"><Cloud size={150} className="text-green-100" /></div>
      </div>

      <TransformWrapper initialScale={0.65} centerOnInit>
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            {/* Soft Controls */}
            <div className="absolute top-10 right-10 flex flex-col gap-4 z-10">
              <button onClick={() => zoomIn()} className="p-4 bg-white/90 backdrop-blur-md shadow-xl rounded-[1.5rem] hover:bg-white transition-all active:scale-90 border border-gray-50 text-emerald-600">
                <ZoomIn size={24} />
              </button>
              <button onClick={() => zoomOut()} className="p-4 bg-white/90 backdrop-blur-md shadow-xl rounded-[1.5rem] hover:bg-white transition-all active:scale-90 border border-gray-50 text-emerald-600">
                <ZoomOut size={24} />
              </button>
              <button onClick={() => resetTransform()} className="p-4 bg-white/90 backdrop-blur-md shadow-xl rounded-[1.5rem] hover:bg-white transition-all active:scale-90 border border-gray-50 text-orange-500">
                <Maximize size={24} />
              </button>
            </div>

            <TransformComponent wrapperClass="!w-full !h-full cursor-grab active:cursor-grabbing">
              <svg width="1200" height="1000" viewBox="0 0 1000 1000">
                <defs>
                  <filter id="handDrawn" x="-20%" y="-20%" width="140%" height="140%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" result="noise" />
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" />
                  </filter>
                  <linearGradient id="activeLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#a7f3d0" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>

                {/* Ground under each root */}
                {PHYSICS_FOREST.filter(n => n.type === 'root').map(root => (
                  <g key={`ground-${root.id}`}>
                    <ellipse cx={root.x} cy={root.y + 20} rx="80" ry="20" fill="#e2e8f0" opacity="0.5" />
                    <path d={`M ${root.x-40} ${root.y+15} q 40 -10 80 0`} stroke="#cbd5e1" fill="none" strokeWidth="2" />
                  </g>
                ))}

                {/* Connections */}
                {PHYSICS_FOREST.map(node => renderConnection(node))}

                {/* Nodes */}
                {PHYSICS_FOREST.map(node => {
                  const mastered = isMastered(node);
                  return (
                    <motion.g 
                      key={node.id}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      whileHover={{ scale: 1.1, rotate: mastered ? [0, -2, 2, 0] : 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      className="cursor-pointer"
                    >
                      {/* Leaf Shape */}
                      <path
                        transform={`translate(${node.x}, ${node.y})`}
                        d={getBlobPath(node.size)}
                        fill={mastered ? (node.type === 'root' ? '#059669' : '#10b981') : '#ffffff'}
                        stroke={mastered ? '#064e3b' : '#94a3b8'}
                        strokeWidth={node.type === 'root' ? 4 : 2}
                        filter="url(#handDrawn)"
                        className="transition-colors duration-1000"
                      />

                      {/* Mastery Glow */}
                      {mastered && (
                        <motion.circle
                          cx={node.x}
                          cy={node.y}
                          r={node.size / 2}
                          fill="white"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0, 0.2, 0] }}
                          transition={{ repeat: Infinity, duration: 3 }}
                        />
                      )}

                      {/* Label Label */}
                      <g transform={`translate(${node.x}, ${node.y + node.size/2 + 15})`}>
                        <rect x="-40" y="0" width="80" height="22" rx="11" fill={mastered ? "#ecfdf5" : "#f8fafc"} className="stroke-gray-100" />
                        <text
                          textAnchor="middle"
                          y="15"
                          fontSize="11px"
                          fontWeight="900"
                          fill={mastered ? "#047857" : "#94a3b8"}
                          className="select-none uppercase tracking-tighter"
                        >
                          {node.label}
                        </text>
                      </g>
                    </motion.g>
                  );
                })}
              </svg>
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
      
      {/* HUD */}
      <div className="absolute bottom-12 left-12 p-10 bg-white/80 backdrop-blur-2xl rounded-[3rem] shadow-[0_30px_60px_rgba(0,0,0,0.12)] border border-white/50 max-w-sm">
        <div className="flex items-center gap-5 mb-6">
          <div className="p-4 bg-gradient-to-tr from-emerald-500 to-green-400 text-white rounded-3xl shadow-lg shadow-green-100">
            <Trees size={32} />
          </div>
          <div>
            <h4 className="font-black text-2xl text-gray-900 tracking-tight">物理成长森林</h4>
            <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase tracking-widest mt-1">
              <Wind size={14} /> Living Ecosystem
            </div>
          </div>
        </div>
        <div className="space-y-5">
          <div className="flex justify-between items-end">
            <span className="text-gray-400 font-bold text-sm uppercase tracking-widest">Growth Level</span>
            <span className="text-3xl font-black text-emerald-600 tabular-nums">
              {Math.round((PHYSICS_FOREST.filter(n => isMastered(n)).length / PHYSICS_FOREST.length) * 100)}
              <span className="text-sm ml-1">%</span>
            </span>
          </div>
          <div className="relative h-4 w-full bg-gray-100 rounded-full overflow-hidden p-1">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(PHYSICS_FOREST.filter(n => isMastered(n)).length / PHYSICS_FOREST.length) * 100}%` }}
              transition={{ duration: 2 }}
              className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full"
            />
          </div>
          <p className="text-sm text-gray-400 font-medium">
            完成复习任务，唤醒你的 <span className="text-emerald-500 font-bold">6 棵物理之树</span>。
          </p>
        </div>
      </div>
    </div>
  );
};
