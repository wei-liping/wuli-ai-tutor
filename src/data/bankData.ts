import type { Topic } from "../types";

export const QUESTION_BANK: Topic[] = [
  // ── 运动学 ──
  {
    id: "topic-km6",
    name: "匀变速直线运动",
    groupId: "kinematics",
    knowledgeNodeIds: ["km6"],
    questions: [
      {
        id: "q-km6-1",
        topicId: "topic-km6",
        content:
          "一辆汽车以 $10\\,\\text{m/s}$ 的速度匀速行驶，突然刹车，加速度大小为 $2\\,\\text{m/s}^2$。求刹车后 $3\\,\\text{s}$ 内的位移。",
        solution:
          "解：刹车为匀减速运动，$v_0=10\\,\\text{m/s}$，$a=-2\\,\\text{m/s}^2$。\n\n先求停止时间：$t_0=v_0/|a|=10/2=5\\,\\text{s}$\n\n因为 $3\\,\\text{s}<5\\,\\text{s}$，汽车未停。\n\n$s=v_0t+\\frac{1}{2}at^2=10\\times3+\\frac{1}{2}\\times(-2)\\times9=30-9=21\\,\\text{m}$",
        difficulty: 2,
        hints: ["先判断 3s 时汽车是否已停下", "用匀变速直线运动公式"],
      },
      {
        id: "q-km6-2",
        topicId: "topic-km6",
        content:
          "一个物体从静止开始做匀加速直线运动，第 $3\\,\\text{s}$ 内的位移是 $5\\,\\text{m}$。求物体的加速度。",
        solution:
          "解：第 3s 内的位移 = 前 3s 位移 - 前 2s 位移\n\n$s_3 = \\frac{1}{2}a(3^2) - \\frac{1}{2}a(2^2) = \\frac{9a}{2} - \\frac{4a}{2} = \\frac{5a}{2}$\n\n所以 $\\frac{5a}{2}=5$，$a=2\\,\\text{m/s}^2$",
        difficulty: 2,
        hints: ["第 n 秒内的位移 = 前 n 秒位移 - 前 (n-1) 秒位移"],
      },
      {
        id: "q-km6-3",
        topicId: "topic-km6",
        content:
          "物体做匀加速直线运动，在前 $2\\,\\text{s}$ 内位移为 $12\\,\\text{m}$，在前 $4\\,\\text{s}$ 内位移为 $40\\,\\text{m}$。求初速度和加速度。",
        solution:
          "解：由 $s=v_0t+\\frac{1}{2}at^2$\n\n$12=2v_0+2a$ ... ①\n$40=4v_0+8a$ ... ②\n\n由 ② - 2×① 得：$40-24=8a-4a$，$16=4a$，$a=4\\,\\text{m/s}^2$\n\n代入 ①：$12=2v_0+8$，$v_0=2\\,\\text{m/s}$",
        difficulty: 3,
        hints: ["列两个方程联立求解"],
      },
    ],
  },
  {
    id: "topic-km7",
    name: "自由落体运动",
    groupId: "kinematics",
    knowledgeNodeIds: ["km7"],
    questions: [
      {
        id: "q-km7-1",
        topicId: "topic-km7",
        content:
          "从高处自由释放一个小球，经 $2\\,\\text{s}$ 落地。求释放点的高度和落地时的速度（取 $g=10\\,\\text{m/s}^2$）。",
        solution:
          "解：$h=\\frac{1}{2}gt^2=\\frac{1}{2}\\times10\\times4=20\\,\\text{m}$\n\n$v=gt=10\\times2=20\\,\\text{m/s}$",
        difficulty: 1,
        hints: ["自由落体初速度为零", "直接代入公式"],
      },
      {
        id: "q-km7-2",
        topicId: "topic-km7",
        content:
          "一个物体从 $45\\,\\text{m}$ 高处自由下落，求最后 $1\\,\\text{s}$ 内的位移（取 $g=10\\,\\text{m/s}^2$）。",
        solution:
          "解：总下落时间 $t=\\sqrt{\\frac{2h}{g}}=\\sqrt{\\frac{2\\times45}{10}}=3\\,\\text{s}$\n\n前 2s 位移：$s_2=\\frac{1}{2}\\times10\\times4=20\\,\\text{m}$\n\n最后 1s 位移：$\\Delta s=45-20=25\\,\\text{m}$",
        difficulty: 2,
        hints: ["先算总下落时间", "最后 1s 的位移 = 总位移 - 前 (t-1)s 的位移"],
      },
    ],
  },

  // ── 动力学 ──
  {
    id: "topic-dy5",
    name: "受力分析",
    groupId: "dynamics",
    knowledgeNodeIds: ["dy5"],
    questions: [
      {
        id: "q-dy5-1",
        topicId: "topic-dy5",
        content:
          "一个质量为 $2\\,\\text{kg}$ 的物体放在倾角为 $30°$ 的光滑斜面上，求物体所受的各个力及合力。（取 $g=10\\,\\text{m/s}^2$）",
        solution:
          "解：物体受两个力：\n1. 重力 $G=mg=2\\times10=20\\,\\text{N}$，方向竖直向下\n2. 法向支持力 $N$，垂直斜面向上\n\n沿斜面分解：$G_{\\parallel}=mg\\sin30°=20\\times0.5=10\\,\\text{N}$\n\n$G_{\\perp}=mg\\cos30°=20\\times\\frac{\\sqrt{3}}{2}\\approx17.3\\,\\text{N}$\n\n由于垂直斜面方向平衡：$N=G_{\\perp}\\approx17.3\\,\\text{N}$\n\n合力 = $G_{\\parallel}=10\\,\\text{N}$，沿斜面向下",
        difficulty: 2,
        hints: ["光滑斜面没有摩擦力", "将重力沿斜面和垂直斜面分解"],
      },
      {
        id: "q-dy5-2",
        topicId: "topic-dy5",
        content:
          "用一根绳子将一个重 $10\\,\\text{N}$ 的小球悬挂在竖直墙壁上，绳子与墙壁的夹角为 $60°$。求绳子的拉力和墙壁的支持力。",
        solution:
          "解：小球受三力平衡：重力 $G=10\\,\\text{N}$、绳拉力 $T$、墙壁支持力 $N$（水平向外）。\n\n竖直方向：$T\\cos60°=G$，$T\\times0.5=10$，$T=20\\,\\text{N}$\n\n水平方向：$N=T\\sin60°=20\\times\\frac{\\sqrt{3}}{2}=10\\sqrt{3}\\approx17.3\\,\\text{N}$",
        difficulty: 3,
        hints: ["画出受力图", "沿水平和竖直方向分解"],
      },
    ],
  },
  {
    id: "topic-dy7",
    name: "牛顿第二定律",
    groupId: "dynamics",
    knowledgeNodeIds: ["dy7"],
    questions: [
      {
        id: "q-dy7-1",
        topicId: "topic-dy7",
        content:
          "一个质量为 $5\\,\\text{kg}$ 的物体放在水平面上，动摩擦因数 $\\mu=0.2$。用 $20\\,\\text{N}$ 的水平力推物体，求物体的加速度。（取 $g=10\\,\\text{m/s}^2$）",
        solution:
          "解：摩擦力 $f=\\mu mg=0.2\\times5\\times10=10\\,\\text{N}$\n\n由牛顿第二定律：$F-f=ma$\n\n$20-10=5a$，$a=2\\,\\text{m/s}^2$",
        difficulty: 2,
        hints: ["先求摩擦力", "用 F_合=ma"],
      },
      {
        id: "q-dy7-2",
        topicId: "topic-dy7",
        content:
          "在光滑水平面上，质量为 $2\\,\\text{kg}$ 和 $3\\,\\text{kg}$ 的两个物体接触放置。用 $10\\,\\text{N}$ 的力推 $2\\,\\text{kg}$ 的物体。求两物体的加速度和它们之间的相互作用力。",
        solution:
          "解：整体法：$a=\\frac{F}{m_1+m_2}=\\frac{10}{2+3}=2\\,\\text{m/s}^2$\n\n隔离 $3\\,\\text{kg}$ 物体：$N=m_2 a=3\\times2=6\\,\\text{N}$\n\n两物体间相互作用力为 $6\\,\\text{N}$",
        difficulty: 2,
        hints: ["先用整体法求加速度", "再用隔离法求相互作用力"],
      },
    ],
  },

  // ── 功与能 ──
  {
    id: "topic-en3",
    name: "动能定理",
    groupId: "energy",
    knowledgeNodeIds: ["en3"],
    questions: [
      {
        id: "q-en3-1",
        topicId: "topic-en3",
        content:
          "一个质量为 $1\\,\\text{kg}$ 的物体以 $4\\,\\text{m/s}$ 的速度在粗糙水平面上滑行，滑行 $3\\,\\text{m}$ 后停下。求摩擦力大小。",
        solution:
          "解：由动能定理 $W_{合}=\\Delta E_k$\n\n$-f\\cdot s=0-\\frac{1}{2}mv^2$\n\n$-f\\times3=-\\frac{1}{2}\\times1\\times16$\n\n$f=\\frac{8}{3}\\approx2.67\\,\\text{N}$",
        difficulty: 2,
        hints: ["物体最终停下，末动能为零", "摩擦力做负功"],
      },
    ],
  },
  {
    id: "topic-en6",
    name: "机械能守恒定律",
    groupId: "energy",
    knowledgeNodeIds: ["en6"],
    questions: [
      {
        id: "q-en6-1",
        topicId: "topic-en6",
        content:
          "一个小球从高 $5\\,\\text{m}$ 处自由下落，不计空气阻力。求小球落地时的速度（取 $g=10\\,\\text{m/s}^2$）。",
        solution:
          "解：由机械能守恒：$mgh=\\frac{1}{2}mv^2$\n\n$v=\\sqrt{2gh}=\\sqrt{2\\times10\\times5}=10\\,\\text{m/s}$",
        difficulty: 1,
        hints: ["势能全部转化为动能"],
      },
    ],
  },

  // ── 静电学 ──
  {
    id: "topic-es1",
    name: "电荷与库仑定律",
    groupId: "electrostatics",
    knowledgeNodeIds: ["es1"],
    questions: [
      {
        id: "q-es1-1",
        topicId: "topic-es1",
        content:
          "两个点电荷 $q_1=+4\\times10^{-8}\\,\\text{C}$，$q_2=-9\\times10^{-8}\\,\\text{C}$，相距 $r=0.3\\,\\text{m}$。求它们之间的库仑力。（取 $k=9\\times10^9\\,\\text{N·m}^2/\\text{C}^2$）",
        solution:
          "解：$F=k\\frac{|q_1||q_2|}{r^2}=9\\times10^9\\times\\frac{4\\times10^{-8}\\times9\\times10^{-8}}{0.09}$\n\n$=9\\times10^9\\times\\frac{36\\times10^{-16}}{0.09}=9\\times10^9\\times4\\times10^{-14}=3.6\\times10^{-4}\\,\\text{N}$\n\n方向为相互吸引（异种电荷）。",
        difficulty: 2,
        hints: ["注意单位换算", "异种电荷相互吸引"],
      },
    ],
  },

  // ── 电路 ──
  {
    id: "topic-cr5",
    name: "闭合电路欧姆定律",
    groupId: "circuits",
    knowledgeNodeIds: ["cr5"],
    questions: [
      {
        id: "q-cr5-1",
        topicId: "topic-cr5",
        content:
          "一个电动势为 $12\\,\\text{V}$、内阻为 $1\\,\\Omega$ 的电池，外接一个 $5\\,\\Omega$ 的电阻。求电路中的电流和路端电压。",
        solution:
          "解：$I=\\frac{\\varepsilon}{R+r}=\\frac{12}{5+1}=2\\,\\text{A}$\n\n路端电压 $U=\\varepsilon-Ir=12-2\\times1=10\\,\\text{V}$",
        difficulty: 1,
        hints: ["直接用闭合电路欧姆定律"],
      },
    ],
  },

  // ── 电磁学 ──
  {
    id: "topic-mg5",
    name: "电磁感应",
    groupId: "magnetism",
    knowledgeNodeIds: ["mg5"],
    questions: [
      {
        id: "q-mg5-1",
        topicId: "topic-mg5",
        content:
          "一根长 $0.5\\,\\text{m}$ 的导体棒以 $4\\,\\text{m/s}$ 的速度在磁感应强度 $B=0.2\\,\\text{T}$ 的匀强磁场中垂直切割磁力线。求感应电动势。",
        solution:
          "解：$\\varepsilon=BLv=0.2\\times0.5\\times4=0.4\\,\\text{V}$",
        difficulty: 1,
        hints: ["用切割公式 ε=BLv"],
      },
    ],
  },

  // ── 曲线运动 ──
  {
    id: "topic-cv2",
    name: "平抛运动",
    groupId: "curvilinear",
    knowledgeNodeIds: ["cv2"],
    questions: [
      {
        id: "q-cv2-1",
        topicId: "topic-cv2",
        content:
          "一个物体以 $10\\,\\text{m/s}$ 的水平速度从 $20\\,\\text{m}$ 高处抛出。求落地时间和水平射程（取 $g=10\\,\\text{m/s}^2$，不计空气阻力）。",
        solution:
          "解：竖直方向（自由落体）：\n$h=\\frac{1}{2}gt^2$，$20=\\frac{1}{2}\\times10\\times t^2$，$t=2\\,\\text{s}$\n\n水平方向（匀速）：\n$x=v_0 t=10\\times2=20\\,\\text{m}$",
        difficulty: 2,
        hints: ["水平和竖直方向独立分析", "竖直方向是自由落体"],
      },
    ],
  },

  // ── 动量 ──
  {
    id: "topic-mm3",
    name: "动量守恒定律",
    groupId: "momentum",
    knowledgeNodeIds: ["mm3"],
    questions: [
      {
        id: "q-mm3-1",
        topicId: "topic-mm3",
        content:
          "在光滑水平面上，一个质量为 $2\\,\\text{kg}$ 的小车以 $3\\,\\text{m/s}$ 向右运动，与一个静止的质量为 $1\\,\\text{kg}$ 的小球发生完全非弹性碰撞。求碰后共同速度。",
        solution:
          "解：由动量守恒 $m_1v_1+m_2v_2=(m_1+m_2)v$\n\n$2\\times3+1\\times0=(2+1)v$\n\n$v=2\\,\\text{m/s}$，方向向右",
        difficulty: 2,
        hints: [
          "完全非弹性碰撞后两者合为一体",
          "动量守恒：碰前总动量 = 碰后总动量",
        ],
      },
    ],
  },
];
