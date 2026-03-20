// ─── Types ───────────────────────────────────────────────

export interface KnowledgeNode {
  id: string;
  label: string;
  val: number;
  tags: string[];
  group: string;
  description?: string;
}

export interface KnowledgeEdge {
  source: string;
  target: string;
  type: "prerequisite" | "related";
}

export type MasteryLevel = 0 | 1 | 2 | 3;

// ─── Group Metadata ──────────────────────────────────────

export const GROUP_INFO: Record<string, { label: string; color: string }> = {
  kinematics: { label: "运动学", color: "#60A5FA" },
  dynamics: { label: "动力学", color: "#F472B6" },
  curvilinear: { label: "曲线运动", color: "#A78BFA" },
  energy: { label: "功与能", color: "#FB923C" },
  momentum: { label: "动量", color: "#22D3EE" },
  electrostatics: { label: "静电学", color: "#FBBF24" },
  circuits: { label: "电路", color: "#2DD4BF" },
  magnetism: { label: "电磁学", color: "#818CF8" },
  thermodynamics: { label: "热学", color: "#F87171" },
  optics: { label: "光学", color: "#38BDF8" },
  modern: { label: "近代物理", color: "#C084FC" },
};

// ─── Mastery Status Labels ───────────────────────────────

export const MASTERY_INFO: Record<
  MasteryLevel,
  { label: string; color: string; bgClass: string }
> = {
  0: {
    label: "尚未解锁",
    color: "#6B7280",
    bgClass: "bg-gray-500/20 text-gray-400",
  },
  1: {
    label: "未掌握",
    color: "#EF4444",
    bgClass: "bg-red-500/20 text-red-400",
  },
  2: {
    label: "掌握中",
    color: "#F59E0B",
    bgClass: "bg-amber-500/20 text-amber-400",
  },
  3: {
    label: "已掌握",
    color: "#10B981",
    bgClass: "bg-emerald-500/20 text-emerald-400",
  },
};

// ─── Physics Knowledge Nodes ─────────────────────────────

export const PHYSICS_NODES: KnowledgeNode[] = [
  // ── 运动学 (Kinematics) ──
  {
    id: "km1",
    label: "质点",
    val: 8,
    tags: ["质点"],
    group: "kinematics",
    description:
      "当物体的形状和大小对研究问题的影响可忽略时，可将物体看作质点。",
  },
  {
    id: "km2",
    label: "参考系",
    val: 8,
    tags: ["参考系"],
    group: "kinematics",
    description: "描述运动时选定的参照物体。不同参考系下运动描述可能不同。",
  },
  {
    id: "km3",
    label: "位移与路程",
    val: 12,
    tags: ["位移", "路程"],
    group: "kinematics",
    description: "位移是从起点到终点的有向线段，路程是实际走过的距离。",
  },
  {
    id: "km4",
    label: "速度",
    val: 15,
    tags: ["速度", "瞬时速度", "平均速度"],
    group: "kinematics",
    description: "描述物体运动快慢和方向的物理量，包括平均速度和瞬时速度。",
  },
  {
    id: "km5",
    label: "加速度",
    val: 20,
    tags: ["加速度"],
    group: "kinematics",
    description: "速度变化量与时间的比值，描述速度变化的快慢。",
  },
  {
    id: "km6",
    label: "匀变速直线运动",
    val: 25,
    tags: ["匀变速直线运动", "位移公式", "速度公式"],
    group: "kinematics",
    description: "加速度恒定的直线运动。掌握三大公式是解题核心。",
  },
  {
    id: "km7",
    label: "自由落体运动",
    val: 18,
    tags: ["自由落体", "重力加速度"],
    group: "kinematics",
    description: "只受重力作用、初速度为零的匀加速直线运动，g≈9.8m/s²。",
  },
  {
    id: "km8",
    label: "v-t 图像分析",
    val: 15,
    tags: ["v-t图像", "运动图像"],
    group: "kinematics",
    description: "通过速度-时间图像分析运动过程，斜率为加速度，面积为位移。",
  },

  // ── 动力学 (Dynamics) ──
  {
    id: "dy1",
    label: "重力",
    val: 12,
    tags: ["重力", "G=mg"],
    group: "dynamics",
    description: "地球对物体的引力，G=mg，方向竖直向下。",
  },
  {
    id: "dy2",
    label: "弹力与胡克定律",
    val: 15,
    tags: ["弹力", "胡克定律"],
    group: "dynamics",
    description: "物体发生弹性形变时产生的力。弹簧弹力 F=kx。",
  },
  {
    id: "dy3",
    label: "摩擦力",
    val: 18,
    tags: ["摩擦力", "滑动摩擦", "静摩擦"],
    group: "dynamics",
    description: "阻碍物体相对运动（趋势）的力。滑动摩擦力 f=μN。",
  },
  {
    id: "dy4",
    label: "力的合成与分解",
    val: 20,
    tags: ["力的合成", "平行四边形定则"],
    group: "dynamics",
    description: "用平行四边形定则求合力或分力，矢量运算的基础。",
  },
  {
    id: "dy5",
    label: "受力分析",
    val: 28,
    tags: ["受力分析", "隔离法", "整体法"],
    group: "dynamics",
    description: "分析物体所受全部外力的方法，是力学解题的第一步。",
  },
  {
    id: "dy6",
    label: "牛顿第一定律",
    val: 15,
    tags: ["牛顿第一定律", "惯性"],
    group: "dynamics",
    description:
      "不受外力或合力为零时，物体保持静止或匀速直线运动。揭示了惯性。",
  },
  {
    id: "dy7",
    label: "牛顿第二定律",
    val: 35,
    tags: ["牛顿第二定律", "F=ma"],
    group: "dynamics",
    description: "F=ma，力学的核心定律。加速度与合力成正比，与质量成反比。",
  },
  {
    id: "dy8",
    label: "牛顿第三定律",
    val: 12,
    tags: ["牛顿第三定律", "作用力与反作用力"],
    group: "dynamics",
    description: "作用力与反作用力大小相等、方向相反、作用在不同物体上。",
  },
  {
    id: "dy9",
    label: "超重与失重",
    val: 12,
    tags: ["超重", "失重"],
    group: "dynamics",
    description: "加速度方向向上为超重，向下为失重。完全失重时 a=g。",
  },

  // ── 曲线运动 (Curvilinear Motion) ──
  {
    id: "cv1",
    label: "运动的合成与分解",
    val: 18,
    tags: ["运动合成", "运动分解"],
    group: "curvilinear",
    description: "将复杂运动分解为简单分运动，分别分析后再合成。",
  },
  {
    id: "cv2",
    label: "平抛运动",
    val: 22,
    tags: ["平抛运动", "轨迹方程"],
    group: "curvilinear",
    description: "水平方向匀速 + 竖直方向自由落体的合运动。",
  },
  {
    id: "cv3",
    label: "圆周运动",
    val: 22,
    tags: ["圆周运动", "角速度", "线速度"],
    group: "curvilinear",
    description: "沿圆弧的运动，用角速度ω、线速度v、周期T等描述。",
  },
  {
    id: "cv4",
    label: "向心力与向心加速度",
    val: 20,
    tags: ["向心力", "向心加速度"],
    group: "curvilinear",
    description: "做圆周运动的物体所受合力指向圆心，F=mω²r=mv²/r。",
  },
  {
    id: "cv5",
    label: "万有引力定律",
    val: 25,
    tags: ["万有引力", "开普勒定律"],
    group: "curvilinear",
    description: "F=GMm/r²，任意两个有质量的物体之间都存在引力。",
  },
  {
    id: "cv6",
    label: "天体运动与宇宙速度",
    val: 20,
    tags: ["天体运动", "宇宙速度", "卫星"],
    group: "curvilinear",
    description: "天体绕中心天体做圆周运动，三个宇宙速度对应不同逃逸条件。",
  },

  // ── 功与能 (Energy) ──
  {
    id: "en1",
    label: "功",
    val: 18,
    tags: ["功", "W=Fs"],
    group: "energy",
    description: "力在位移方向上做的功 W=Fscosθ，正功加速、负功减速。",
  },
  {
    id: "en2",
    label: "功率",
    val: 15,
    tags: ["功率", "P=Fv"],
    group: "energy",
    description: "做功的快慢，P=W/t=Fv。汽车启动有恒功率和恒加速度两种模式。",
  },
  {
    id: "en3",
    label: "动能定理",
    val: 25,
    tags: ["动能定理", "动能"],
    group: "energy",
    description: "合力做的功等于动能的变化量 W=½mv²₂−½mv²₁。",
  },
  {
    id: "en4",
    label: "重力势能",
    val: 15,
    tags: ["重力势能", "mgh"],
    group: "energy",
    description: "Ep=mgh，取决于高度参考点的选取。重力做正功势能减小。",
  },
  {
    id: "en5",
    label: "弹性势能",
    val: 12,
    tags: ["弹性势能"],
    group: "energy",
    description: "弹性形变的物体具有的势能，与形变量有关。",
  },
  {
    id: "en6",
    label: "机械能守恒定律",
    val: 25,
    tags: ["机械能守恒"],
    group: "energy",
    description: "只有重力和弹力做功时，动能和势能互相转化，总机械能不变。",
  },

  // ── 动量 (Momentum) ──
  {
    id: "mm1",
    label: "冲量",
    val: 15,
    tags: ["冲量", "I=Ft"],
    group: "momentum",
    description: "力和时间的乘积 I=Ft，描述力在一段时间内的累积效果。",
  },
  {
    id: "mm2",
    label: "动量与动量定理",
    val: 22,
    tags: ["动量", "动量定理", "p=mv"],
    group: "momentum",
    description: "p=mv。合力的冲量等于动量的变化量 Ft=Δp。",
  },
  {
    id: "mm3",
    label: "动量守恒定律",
    val: 25,
    tags: ["动量守恒"],
    group: "momentum",
    description: "系统不受外力或合外力为零时，总动量保持不变。",
  },
  {
    id: "mm4",
    label: "碰撞与爆炸",
    val: 18,
    tags: ["弹性碰撞", "完全非弹性碰撞", "爆炸"],
    group: "momentum",
    description: "碰撞分为弹性碰撞和非弹性碰撞，结合动量守恒和能量关系求解。",
  },

  // ── 静电学 (Electrostatics) ──
  {
    id: "es1",
    label: "电荷与库仑定律",
    val: 20,
    tags: ["电荷", "库仑定律"],
    group: "electrostatics",
    description: "点电荷间的力 F=kq₁q₂/r²，同种电荷相斥，异种相吸。",
  },
  {
    id: "es2",
    label: "电场与电场线",
    val: 22,
    tags: ["电场", "电场强度", "电场线"],
    group: "electrostatics",
    description: "电荷周围存在电场 E=F/q。电场线从正到负，疏密表示强弱。",
  },
  {
    id: "es3",
    label: "电势与电势差",
    val: 20,
    tags: ["电势", "电势差", "等势面"],
    group: "electrostatics",
    description: "电势是电场的能量特征，U=W/q。沿电场线方向电势降低。",
  },
  {
    id: "es4",
    label: "电容器",
    val: 15,
    tags: ["电容器", "电容"],
    group: "electrostatics",
    description: "C=Q/U，平行板电容器 C=εS/4πkd。储能和电场应用。",
  },
  {
    id: "es5",
    label: "带电粒子在电场中运动",
    val: 22,
    tags: ["带电粒子", "加速", "偏转"],
    group: "electrostatics",
    description: "匀强电场中的加速和偏转，类比平抛运动模型。",
  },

  // ── 电路 (Circuits) ──
  {
    id: "cr1",
    label: "欧姆定律",
    val: 20,
    tags: ["欧姆定律", "I=U/R"],
    group: "circuits",
    description: "I=U/R，导体中电流与两端电压成正比，与电阻成反比。",
  },
  {
    id: "cr2",
    label: "串并联电路",
    val: 18,
    tags: ["串联", "并联", "电路分析"],
    group: "circuits",
    description: "串联分压、并联分流。掌握等效电阻的计算方法。",
  },
  {
    id: "cr3",
    label: "电功与电功率",
    val: 15,
    tags: ["电功", "电功率", "焦耳定律"],
    group: "circuits",
    description: "P=UI=I²R=U²/R，电能转化为热能 Q=I²Rt。",
  },
  {
    id: "cr4",
    label: "电动势与内阻",
    val: 18,
    tags: ["电动势", "内阻"],
    group: "circuits",
    description: "电源将其他形式能量转化为电能的能力，ε=U外+U内。",
  },
  {
    id: "cr5",
    label: "闭合电路欧姆定律",
    val: 22,
    tags: ["闭合电路", "路端电压"],
    group: "circuits",
    description: "I=ε/(R+r)，路端电压 U=ε−Ir。理解内外电路关系。",
  },

  // ── 磁学 (Magnetism) ──
  {
    id: "mg1",
    label: "磁场与磁感线",
    val: 18,
    tags: ["磁场", "磁感线", "磁感应强度"],
    group: "magnetism",
    description: "运动电荷和电流产生磁场，B 的单位是特斯拉 T。",
  },
  {
    id: "mg2",
    label: "安培力",
    val: 18,
    tags: ["安培力", "F=BIL"],
    group: "magnetism",
    description: "通电导线在磁场中受力 F=BILsinθ，方向用左手定则判断。",
  },
  {
    id: "mg3",
    label: "洛伦兹力",
    val: 20,
    tags: ["洛伦兹力", "f=qvB"],
    group: "magnetism",
    description: "运动电荷在磁场中受力 f=qvBsinθ，方向垂直于 v 和 B。",
  },
  {
    id: "mg4",
    label: "带电粒子在磁场中运动",
    val: 22,
    tags: ["磁场中运动", "回旋半径"],
    group: "magnetism",
    description: "洛伦兹力充当向心力，粒子做匀速圆周运动，r=mv/qB。",
  },
  {
    id: "mg5",
    label: "电磁感应",
    val: 25,
    tags: ["电磁感应", "法拉第定律"],
    group: "magnetism",
    description: "ε=−ΔΦ/Δt=BLv。磁通量变化产生感应电动势。",
  },
  {
    id: "mg6",
    label: "楞次定律",
    val: 18,
    tags: ["楞次定律", "感应电流方向"],
    group: "magnetism",
    description: "感应电流的方向总是阻碍引起感应电流的磁通量变化。",
  },

  // ── 热学 (Thermodynamics) ──
  {
    id: "th1",
    label: "分子动理论",
    val: 12,
    tags: ["分子动理论", "分子运动"],
    group: "thermodynamics",
    description: "物质由大量分子组成，分子做永不停息的无规则运动。",
  },
  {
    id: "th2",
    label: "内能与热量",
    val: 15,
    tags: ["内能", "热量", "热传递"],
    group: "thermodynamics",
    description: "内能是分子动能和势能之和，热量是内能转移的量度。",
  },
  {
    id: "th3",
    label: "热力学第一定律",
    val: 18,
    tags: ["热力学第一定律"],
    group: "thermodynamics",
    description: "ΔU=Q+W，系统内能的变化等于吸收的热量加上外界对其做的功。",
  },
  {
    id: "th4",
    label: "理想气体状态方程",
    val: 18,
    tags: ["理想气体", "PV=nRT", "气体实验定律"],
    group: "thermodynamics",
    description: "PV/T=C，等温、等压、等容变化是其特殊情况。",
  },

  // ── 光学 (Optics) ──
  {
    id: "op1",
    label: "光的折射定律",
    val: 15,
    tags: ["折射", "折射率"],
    group: "optics",
    description: "n₁sinθ₁=n₂sinθ₂，光从光密到光疏介质折射角增大。",
  },
  {
    id: "op2",
    label: "全反射",
    val: 12,
    tags: ["全反射", "临界角"],
    group: "optics",
    description: "入射角大于临界角时光全部反射。光纤通信的物理基础。",
  },
  {
    id: "op3",
    label: "光的干涉与衍射",
    val: 15,
    tags: ["干涉", "衍射", "双缝干涉"],
    group: "optics",
    description: "双缝干涉出现明暗相间的条纹，证明了光的波动性。",
  },

  // ── 近代物理 (Modern Physics) ──
  {
    id: "mp1",
    label: "光电效应",
    val: 18,
    tags: ["光电效应", "光量子"],
    group: "modern",
    description: "hν=W+½mv²，光的粒子性体现。存在截止频率。",
  },
  {
    id: "mp2",
    label: "玻尔原子模型",
    val: 15,
    tags: ["玻尔模型", "能级跃迁"],
    group: "modern",
    description: "电子在特定轨道运动，跃迁时吸收或释放特定频率的光子。",
  },
  {
    id: "mp3",
    label: "原子核与核反应",
    val: 15,
    tags: ["原子核", "核裂变", "核聚变", "质能方程"],
    group: "modern",
    description: "E=mc²，核裂变释放能量用于核电，核聚变是太阳的能量来源。",
  },
];

// ─── Knowledge Edges ─────────────────────────────────────

export const PHYSICS_LINKS: KnowledgeEdge[] = [
  // ── 运动学 内部 ──
  { source: "km1", target: "km3", type: "prerequisite" },
  { source: "km2", target: "km3", type: "prerequisite" },
  { source: "km3", target: "km4", type: "prerequisite" },
  { source: "km4", target: "km5", type: "prerequisite" },
  { source: "km5", target: "km6", type: "prerequisite" },
  { source: "km6", target: "km7", type: "related" },
  { source: "km4", target: "km8", type: "prerequisite" },
  { source: "km6", target: "km8", type: "related" },

  // ── 动力学 内部 ──
  { source: "dy1", target: "dy5", type: "prerequisite" },
  { source: "dy2", target: "dy5", type: "prerequisite" },
  { source: "dy3", target: "dy5", type: "prerequisite" },
  { source: "dy4", target: "dy5", type: "prerequisite" },
  { source: "dy5", target: "dy7", type: "prerequisite" },
  { source: "dy6", target: "dy7", type: "related" },
  { source: "dy8", target: "dy5", type: "related" },
  { source: "dy7", target: "dy9", type: "prerequisite" },

  // ── 运动学 → 动力学 ──
  { source: "km5", target: "dy7", type: "prerequisite" },
  { source: "km4", target: "dy6", type: "related" },

  // ── 曲线运动 内部 + 跨章节 ──
  { source: "km6", target: "cv1", type: "prerequisite" },
  { source: "dy4", target: "cv1", type: "prerequisite" },
  { source: "cv1", target: "cv2", type: "prerequisite" },
  { source: "km7", target: "cv2", type: "related" },
  { source: "dy7", target: "cv2", type: "related" },
  { source: "dy7", target: "cv3", type: "prerequisite" },
  { source: "cv3", target: "cv4", type: "prerequisite" },
  { source: "cv4", target: "cv5", type: "prerequisite" },
  { source: "cv5", target: "cv6", type: "prerequisite" },

  // ── 功与能 内部 + 跨章节 ──
  { source: "dy7", target: "en1", type: "prerequisite" },
  { source: "en1", target: "en2", type: "prerequisite" },
  { source: "en1", target: "en3", type: "prerequisite" },
  { source: "dy1", target: "en4", type: "prerequisite" },
  { source: "dy2", target: "en5", type: "prerequisite" },
  { source: "en3", target: "en6", type: "prerequisite" },
  { source: "en4", target: "en6", type: "prerequisite" },
  { source: "en5", target: "en6", type: "related" },

  // ── 动量 内部 + 跨章节 ──
  { source: "dy7", target: "mm1", type: "prerequisite" },
  { source: "mm1", target: "mm2", type: "prerequisite" },
  { source: "mm2", target: "mm3", type: "prerequisite" },
  { source: "mm3", target: "mm4", type: "prerequisite" },
  { source: "en3", target: "mm2", type: "related" },
  { source: "en6", target: "mm3", type: "related" },

  // ── 静电学 内部 ──
  { source: "es1", target: "es2", type: "prerequisite" },
  { source: "es2", target: "es3", type: "prerequisite" },
  { source: "es3", target: "es4", type: "prerequisite" },
  { source: "es2", target: "es5", type: "prerequisite" },
  { source: "dy7", target: "es5", type: "related" },
  { source: "cv2", target: "es5", type: "related" },

  // ── 电路 内部 ──
  { source: "cr1", target: "cr2", type: "prerequisite" },
  { source: "cr2", target: "cr3", type: "prerequisite" },
  { source: "cr4", target: "cr5", type: "prerequisite" },
  { source: "cr1", target: "cr5", type: "prerequisite" },
  { source: "en2", target: "cr3", type: "related" },

  // ── 磁学 内部 + 跨章节 ──
  { source: "mg1", target: "mg2", type: "prerequisite" },
  { source: "mg1", target: "mg3", type: "prerequisite" },
  { source: "mg3", target: "mg4", type: "prerequisite" },
  { source: "cv3", target: "mg4", type: "related" },
  { source: "mg2", target: "mg5", type: "prerequisite" },
  { source: "mg5", target: "mg6", type: "related" },
  { source: "es2", target: "mg1", type: "related" },
  { source: "cr5", target: "mg5", type: "related" },

  // ── 热学 内部 ──
  { source: "th1", target: "th2", type: "prerequisite" },
  { source: "th2", target: "th3", type: "prerequisite" },
  { source: "th3", target: "th4", type: "related" },

  // ── 光学 内部 ──
  { source: "op1", target: "op2", type: "prerequisite" },
  { source: "op1", target: "op3", type: "related" },

  // ── 近代物理 内部 + 跨域 ──
  { source: "op3", target: "mp1", type: "related" },
  { source: "es1", target: "mp1", type: "related" },
  { source: "mp1", target: "mp2", type: "prerequisite" },
  { source: "mp2", target: "mp3", type: "prerequisite" },
];

// ─── Mastery Computation ─────────────────────────────────

export function computeAllMastery(
  rawMastery: Record<string, number>,
): Record<string, MasteryLevel> {
  // #region agent log
  fetch("http://127.0.0.1:7486/ingest/b5c49a68-d102-4f1b-b1d4-b514ccbc2093", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Debug-Session-Id": "655777",
    },
    body: JSON.stringify({
      sessionId: "655777",
      location: "treeData.ts:computeAllMastery",
      message: "called with rawMastery",
      data: {
        keyCount: Object.keys(rawMastery).length,
        keys: Object.keys(rawMastery).slice(0, 20),
        sample: JSON.stringify(rawMastery).substring(0, 300),
      },
      timestamp: Date.now(),
      hypothesisId: "C",
    }),
  }).catch(() => {});
  // #endregion
  const result: Record<string, MasteryLevel> = {};
  const prereqMap: Record<string, string[]> = {};
  const dependentMap: Record<string, string[]> = {};

  PHYSICS_NODES.forEach((n) => {
    prereqMap[n.id] = [];
    dependentMap[n.id] = [];
  });
  PHYSICS_LINKS.forEach((e) => {
    if (e.type === "prerequisite") {
      prereqMap[e.target] = prereqMap[e.target] || [];
      prereqMap[e.target].push(e.source);
      dependentMap[e.source] = dependentMap[e.source] || [];
      dependentMap[e.source].push(e.target);
    }
  });

  const processed = new Set<string>();
  const queue: string[] = [];

  PHYSICS_NODES.forEach((n) => {
    if (prereqMap[n.id].length === 0) queue.push(n.id);
  });

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    if (processed.has(nodeId)) continue;

    const raw = rawMastery[nodeId];
    if (raw !== undefined && raw > 0) {
      result[nodeId] = raw as MasteryLevel;
    } else {
      const prereqs = prereqMap[nodeId];
      if (prereqs.length === 0) {
        result[nodeId] = 1;
      } else {
        const allMastered = prereqs.every((pid) => (result[pid] || 0) >= 2);
        result[nodeId] = allMastered ? 1 : 0;
      }
    }

    processed.add(nodeId);

    (dependentMap[nodeId] || []).forEach((depId) => {
      if (
        !processed.has(depId) &&
        prereqMap[depId].every((pid) => processed.has(pid))
      ) {
        queue.push(depId);
      }
    });
  }

  PHYSICS_NODES.forEach((n) => {
    if (!(n.id in result)) {
      result[n.id] = (rawMastery[n.id] as MasteryLevel) || 0;
    }
  });

  return result;
}

// ─── Demo Mastery Data ───────────────────────────────────

export const DEMO_MASTERY: Record<string, number> = {
  km1: 3,
  km2: 3,
  km3: 3,
  km4: 3,
  km5: 3,
  km6: 3,
  km7: 3,
  km8: 2,
  dy1: 3,
  dy2: 2,
  dy3: 2,
  dy4: 2,
  dy5: 2,
  dy6: 2,
  dy7: 1,
  dy8: 1,
  cv1: 1,
  en1: 1,
};
