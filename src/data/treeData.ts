export interface TreeNode {
  id: string;
  label: string;
  x: number;
  y: number;
  size: number;
  tags: string[];
  type: 'root' | 'branch' | 'leaf';
  parent?: string;
  forest: string; // 教材分类: c1, c2, c3, s1, s2, s3
}

export const PHYSICS_FOREST: TreeNode[] = [
  // --- 必修第一册 (c1: 运动学/受力/牛顿) ---
  { id: 'c1_root', label: '必修一', x: 200, y: 850, size: 80, tags: ['必修一'], type: 'root', forest: 'c1' },
  { id: 'c1_kinematics', label: '运动学', x: 150, y: 700, size: 60, tags: ['运动', '速度', '加速度'], type: 'branch', parent: 'c1_root', forest: 'c1' },
  { id: 'c1_force', label: '力与相互作用', x: 250, y: 720, size: 60, tags: ['重力', '弹力', '摩擦力', '受力'], type: 'branch', parent: 'c1_root', forest: 'c1' },
  { id: 'c1_newton', label: '牛顿定律', x: 200, y: 580, size: 65, tags: ['牛顿', '惯性', '加速度'], type: 'branch', parent: 'c1_root', forest: 'c1' },
  
  // --- 必修第二册 (c2: 抛体/圆周/引力/机械能) ---
  { id: 'c2_root', label: '必修二', x: 500, y: 850, size: 80, tags: ['必修二'], type: 'root', forest: 'c2' },
  { id: 'c2_projectile', label: '抛体运动', x: 450, y: 700, size: 60, tags: ['平抛', '斜抛'], type: 'branch', parent: 'c2_root', forest: 'c2' },
  { id: 'c2_circular', label: '圆周运动', x: 550, y: 720, size: 60, tags: ['向心', '角速度'], type: 'branch', parent: 'c2_root', forest: 'c2' },
  { id: 'c2_gravity', label: '万有引力', x: 500, y: 580, size: 65, tags: ['引力', '航天', '卫星'], type: 'branch', parent: 'c2_root', forest: 'c2' },
  { id: 'c2_energy', label: '机械能', x: 400, y: 550, size: 60, tags: ['功', '动能', '势能', '守恒'], type: 'branch', parent: 'c2_root', forest: 'c2' },

  // --- 必修第三册 (c3: 电场/电路/磁场初步) ---
  { id: 'c3_root', label: '必修三', x: 800, y: 850, size: 80, tags: ['必修三'], type: 'root', forest: 'c3' },
  { id: 'c3_electrostatic', label: '静电场', x: 750, y: 700, size: 65, tags: ['电荷', '库仑', '电势'], type: 'branch', parent: 'c3_root', forest: 'c3' },
  { id: 'c3_circuit', label: '电路与电流', x: 850, y: 720, size: 65, tags: ['欧姆', '电阻', '串并联'], type: 'branch', parent: 'c3_root', forest: 'c3' },
  { id: 'c3_magnetic_init', label: '磁场初步', x: 800, y: 580, size: 60, tags: ['磁感应', '安培'], type: 'branch', parent: 'c3_root', forest: 'c3' },

  // --- 选修第一册 (s1: 动量/波/光/相对论) ---
  { id: 's1_root', label: '选修一', x: 200, y: 350, size: 80, tags: ['选修一'], type: 'root', forest: 's1' },
  { id: 's1_momentum', label: '动量', x: 150, y: 200, size: 65, tags: ['动量', '冲量', '碰撞'], type: 'branch', parent: 's1_root', forest: 's1' },
  { id: 's1_wave', label: '振动与波', x: 250, y: 220, size: 65, tags: ['简谐运动', '机械波'], type: 'branch', parent: 's1_root', forest: 's1' },
  { id: 's1_light', label: '光', x: 200, y: 100, size: 60, tags: ['折射', '反射', '干涉'], type: 'branch', parent: 's1_root', forest: 's1' },

  // --- 选修第二册 (s2: 交流电/传感器) ---
  { id: 's2_root', label: '选修二', x: 500, y: 350, size: 80, tags: ['选修二'], type: 'root', forest: 's2' },
  { id: 's2_ac', label: '交变电流', x: 450, y: 200, size: 65, tags: ['交流电', '有效值'], type: 'branch', parent: 's2_root', forest: 's2' },
  { id: 's2_transformer', label: '变压器', x: 550, y: 220, size: 65, tags: ['变压器', '输电'], type: 'branch', parent: 's2_root', forest: 's2' },

  // --- 选修第三册 (s3: 热学/原子物理) ---
  { id: 's3_root', label: '选修三', x: 800, y: 350, size: 80, tags: ['选修三'], type: 'root', forest: 's3' },
  { id: 's3_thermodynamics', label: '热学', x: 750, y: 200, size: 65, tags: ['分子', '热力学'], type: 'branch', parent: 's3_root', forest: 's3' },
  { id: 's3_atomic', label: '原子物理', x: 850, y: 220, size: 65, tags: ['原子核', '光电效应', '核能'], type: 'branch', parent: 's3_root', forest: 's3' },
];
