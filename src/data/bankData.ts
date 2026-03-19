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
      {
        id: "q-dy7-3",
        topicId: "topic-dy7",
        content:
          "质量为 $2\\,\\text{kg}$ 的物体沿倾角 $\\theta=30°$ 的粗糙斜面匀加速下滑，加速度 $a=3\\,\\text{m/s}^2$。求物体与斜面间的动摩擦因数。（取 $g=10\\,\\text{m/s}^2$）",
        solution:
          "解：沿斜面方向：$mg\\sin\\theta-f=ma$\n\n垂直斜面方向：$N=mg\\cos\\theta$\n\n摩擦力 $f=\\mu N=\\mu mg\\cos\\theta$\n\n代入：$mg\\sin\\theta-\\mu mg\\cos\\theta=ma$\n\n$g\\sin30°-\\mu g\\cos30°=a$\n\n$10\\times0.5-\\mu\\times10\\times\\frac{\\sqrt{3}}{2}=3$\n\n$5-5\\sqrt{3}\\,\\mu=3$\n\n$\\mu=\\frac{2}{5\\sqrt{3}}=\\frac{2\\sqrt{3}}{15}\\approx0.23$",
        difficulty: 3,
        hints: [
          "沿斜面和垂直斜面两个方向列方程",
          "摩擦力 f=μN，N 由垂直斜面方向平衡求得",
        ],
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
      {
        id: "q-cv2-2",
        topicId: "topic-cv2",
        content:
          "一个物体从高处水平抛出，落地时速度方向与水平方向的夹角为 $45°$。已知抛出高度为 $h=20\\,\\text{m}$，求初速度。（取 $g=10\\,\\text{m/s}^2$）",
        solution:
          "解：落地时竖直分速度 $v_y=\\sqrt{2gh}=\\sqrt{2\\times10\\times20}=20\\,\\text{m/s}$\n\n落地时速度方向与水平方向夹角 $\\theta=45°$\n\n$\\tan45°=\\frac{v_y}{v_0}=1$\n\n$v_0=v_y=20\\,\\text{m/s}$",
        difficulty: 3,
        hints: [
          "落地时的速度有水平和竖直两个分量",
          "利用速度方向与水平方向夹角的正切值",
        ],
      },
    ],
  },
  {
    id: "topic-cv4",
    name: "圆周运动与向心力",
    groupId: "curvilinear",
    knowledgeNodeIds: ["cv4"],
    questions: [
      {
        id: "q-cv4-1",
        topicId: "topic-cv4",
        content:
          "一个质量为 $0.5\\,\\text{kg}$ 的小球在光滑水平面上做匀速圆周运动，半径 $r=0.4\\,\\text{m}$，线速度 $v=2\\,\\text{m/s}$。求向心加速度和向心力。",
        solution:
          "解：向心加速度 $a=\\frac{v^2}{r}=\\frac{4}{0.4}=10\\,\\text{m/s}^2$\n\n向心力 $F=ma=0.5\\times10=5\\,\\text{N}$",
        difficulty: 2,
        hints: ["向心加速度公式 a=v²/r", "向心力 F=ma"],
      },
      {
        id: "q-cv4-2",
        topicId: "topic-cv4",
        content:
          "汽车以 $v=10\\,\\text{m/s}$ 的速度通过拱形桥顶端，桥面圆弧半径 $R=40\\,\\text{m}$，汽车质量为 $1000\\,\\text{kg}$。求汽车在桥顶对桥面的压力。（取 $g=10\\,\\text{m/s}^2$）",
        solution:
          "解：在桥顶，向心力方向指向圆心（竖直向下）：\n\n$mg-N=\\frac{mv^2}{R}$\n\n$N=mg-\\frac{mv^2}{R}=1000\\times10-\\frac{1000\\times100}{40}=10000-2500=7500\\,\\text{N}$\n\n由牛顿第三定律，汽车对桥面的压力为 $7500\\,\\text{N}$，方向竖直向下。",
        difficulty: 3,
        hints: [
          "在桥顶，重力和支持力的合力提供向心力",
          "注意用牛顿第三定律求压力",
        ],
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
      {
        id: "q-en3-2",
        topicId: "topic-en3",
        content:
          "一个质量为 $2\\,\\text{kg}$ 的物体从高 $h=5\\,\\text{m}$ 的粗糙斜面顶端由静止滑下，到达底端时速度为 $6\\,\\text{m/s}$。求物体克服摩擦力做的功。（取 $g=10\\,\\text{m/s}^2$）",
        solution:
          "解：由动能定理 $W_{合}=\\Delta E_k$\n\n$W_G+W_f=\\frac{1}{2}mv^2-0$\n\n$mgh+W_f=\\frac{1}{2}mv^2$\n\n$W_f=\\frac{1}{2}\\times2\\times36-2\\times10\\times5=36-100=-64\\,\\text{J}$\n\n物体克服摩擦力做的功为 $64\\,\\text{J}$",
        difficulty: 3,
        hints: ["初动能为零，末动能用速度计算", "重力做正功 mgh，摩擦力做负功"],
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
      {
        id: "q-en6-2",
        topicId: "topic-en6",
        content:
          "一个长 $1\\,\\text{m}$ 的单摆从与竖直方向成 $60°$ 角处由静止释放，不计空气阻力。求摆球经过最低点时的速度。（取 $g=10\\,\\text{m/s}^2$）",
        solution:
          "解：摆球下降的高度 $h=L-L\\cos60°=1-1\\times0.5=0.5\\,\\text{m}$\n\n由机械能守恒：$mgh=\\frac{1}{2}mv^2$\n\n$v=\\sqrt{2gh}=\\sqrt{2\\times10\\times0.5}=\\sqrt{10}\\approx3.16\\,\\text{m/s}$",
        difficulty: 2,
        hints: ["先求摆球下降的高度 h=L-Lcosθ", "在最低点势能全部转化为动能"],
      },
    ],
  },

  // ── 动量 ──
  {
    id: "topic-mm2",
    name: "动量定理",
    groupId: "momentum",
    knowledgeNodeIds: ["mm2"],
    questions: [
      {
        id: "q-mm2-1",
        topicId: "topic-mm2",
        content:
          "一个质量为 $0.5\\,\\text{kg}$ 的球以 $6\\,\\text{m/s}$ 的速度水平撞墙后以 $4\\,\\text{m/s}$ 的速度反弹。碰撞时间为 $0.01\\,\\text{s}$。求墙对球的平均力。",
        solution:
          "解：取初速度方向为正方向。\n\n初动量 $p_1=mv_1=0.5\\times6=3\\,\\text{kg·m/s}$\n\n末动量 $p_2=m(-v_2)=0.5\\times(-4)=-2\\,\\text{kg·m/s}$\n\n由动量定理 $F\\Delta t=\\Delta p=p_2-p_1$\n\n$F\\times0.01=-2-3=-5$\n\n$F=-500\\,\\text{N}$\n\n墙对球的平均力大小为 $500\\,\\text{N}$，方向与初速度方向相反。",
        difficulty: 2,
        hints: [
          "注意反弹后速度方向改变，需取正方向",
          "动量定理：合力的冲量等于动量的变化量",
        ],
      },
      {
        id: "q-mm2-2",
        topicId: "topic-mm2",
        content:
          "质量为 $2\\,\\text{kg}$ 的物体从 $5\\,\\text{m}$ 高处自由落下，落入沙坑后经 $0.1\\,\\text{s}$ 停下。求沙坑对物体的平均阻力。（取 $g=10\\,\\text{m/s}^2$）",
        solution:
          "解：物体落地速度 $v=\\sqrt{2gh}=\\sqrt{2\\times10\\times5}=10\\,\\text{m/s}$\n\n取向下为正方向，由动量定理：\n\n$(mg-F)\\Delta t=0-mv$\n\n$(2\\times10-F)\\times0.1=-2\\times10$\n\n$(20-F)\\times0.1=-20$\n\n$20-F=-200$\n\n$F=220\\,\\text{N}$\n\n沙坑对物体的平均阻力为 $220\\,\\text{N}$。",
        difficulty: 3,
        hints: [
          "先用自由落体公式求落地速度",
          "在沙坑中受重力和阻力，末动量为零",
        ],
      },
    ],
  },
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
      {
        id: "q-es1-2",
        topicId: "topic-es1",
        content:
          "真空中两个相同的金属球，分别带电 $q_1=+6\\times10^{-8}\\,\\text{C}$ 和 $q_2=-2\\times10^{-8}\\,\\text{C}$，相距 $r=0.2\\,\\text{m}$。将两球接触后再放回原位，求接触前后库仑力的比值。（取 $k=9\\times10^9\\,\\text{N·m}^2/\\text{C}^2$）",
        solution:
          "解：接触前：$F_1=k\\frac{|q_1||q_2|}{r^2}=9\\times10^9\\times\\frac{6\\times10^{-8}\\times2\\times10^{-8}}{0.04}=2.7\\times10^{-4}\\,\\text{N}$\n\n接触后电荷平分：$q'=\\frac{q_1+q_2}{2}=\\frac{(6-2)\\times10^{-8}}{2}=2\\times10^{-8}\\,\\text{C}$\n\n$F_2=k\\frac{q'^2}{r^2}=9\\times10^9\\times\\frac{(2\\times10^{-8})^2}{0.04}=9\\times10^{-5}\\,\\text{N}$\n\n$\\frac{F_1}{F_2}=\\frac{2.7\\times10^{-4}}{9\\times10^{-5}}=3$",
        difficulty: 3,
        hints: [
          "相同金属球接触后电荷量平均分配",
          "分别计算接触前后的库仑力再求比值",
        ],
      },
    ],
  },

  // ── 电路 ──
  {
    id: "topic-cr1",
    name: "欧姆定律",
    groupId: "circuits",
    knowledgeNodeIds: ["cr1"],
    questions: [
      {
        id: "q-cr1-1",
        topicId: "topic-cr1",
        content:
          "一个电阻 $R=10\\,\\Omega$ 接在 $U=12\\,\\text{V}$ 的电源两端，求通过电阻的电流和电阻消耗的功率。",
        solution:
          "解：由欧姆定律 $I=\\frac{U}{R}=\\frac{12}{10}=1.2\\,\\text{A}$\n\n电阻消耗的功率 $P=UI=12\\times1.2=14.4\\,\\text{W}$",
        difficulty: 1,
        hints: ["直接用欧姆定律 I=U/R", "功率 P=UI"],
      },
      {
        id: "q-cr1-2",
        topicId: "topic-cr1",
        content:
          "两个电阻 $R_1=4\\,\\Omega$ 和 $R_2=6\\,\\Omega$ 串联后接在 $20\\,\\text{V}$ 的电源两端。求各电阻两端的电压和电路中的电流。",
        solution:
          "解：串联总电阻 $R=R_1+R_2=4+6=10\\,\\Omega$\n\n电流 $I=\\frac{U}{R}=\\frac{20}{10}=2\\,\\text{A}$\n\n$R_1$ 两端电压 $U_1=IR_1=2\\times4=8\\,\\text{V}$\n\n$R_2$ 两端电压 $U_2=IR_2=2\\times6=12\\,\\text{V}$\n\n验证：$U_1+U_2=8+12=20\\,\\text{V}=U$ ✓",
        difficulty: 2,
        hints: [
          "串联电路电流处处相等",
          "先求总电阻和电流，再用欧姆定律求各电阻电压",
        ],
      },
    ],
  },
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
      {
        id: "q-cr5-2",
        topicId: "topic-cr5",
        content:
          "电动势 $\\varepsilon=6\\,\\text{V}$、内阻 $r=1\\,\\Omega$ 的电池，外接两个 $6\\,\\Omega$ 的电阻并联。求电路中的总电流和路端电压。",
        solution:
          "解：外电路并联电阻 $R=\\frac{R_1 R_2}{R_1+R_2}=\\frac{6\\times6}{6+6}=3\\,\\Omega$\n\n总电流 $I=\\frac{\\varepsilon}{R+r}=\\frac{6}{3+1}=1.5\\,\\text{A}$\n\n路端电压 $U=\\varepsilon-Ir=6-1.5\\times1=4.5\\,\\text{V}$",
        difficulty: 2,
        hints: [
          "先求并联电阻作为外电路总电阻",
          "再用闭合电路欧姆定律求电流和路端电压",
        ],
      },
    ],
  },

  // ── 电磁学 ──
  {
    id: "topic-mg4",
    name: "洛伦兹力与带电粒子在磁场中的运动",
    groupId: "magnetism",
    knowledgeNodeIds: ["mg4"],
    questions: [
      {
        id: "q-mg4-1",
        topicId: "topic-mg4",
        content:
          "一个电子以 $v=2\\times10^6\\,\\text{m/s}$ 的速度垂直射入磁感应强度 $B=0.01\\,\\text{T}$ 的匀强磁场。求电子所受洛伦兹力的大小和运动轨迹的半径。（电子质量 $m=9.1\\times10^{-31}\\,\\text{kg}$，电子电荷 $e=1.6\\times10^{-19}\\,\\text{C}$）",
        solution:
          "解：洛伦兹力 $F=qvB=1.6\\times10^{-19}\\times2\\times10^6\\times0.01=3.2\\times10^{-15}\\,\\text{N}$\n\n洛伦兹力提供向心力：$qvB=\\frac{mv^2}{r}$\n\n$r=\\frac{mv}{qB}=\\frac{9.1\\times10^{-31}\\times2\\times10^6}{1.6\\times10^{-19}\\times0.01}=\\frac{1.82\\times10^{-24}}{1.6\\times10^{-21}}\\approx1.14\\times10^{-3}\\,\\text{m}\\approx1.14\\,\\text{mm}$",
        difficulty: 2,
        hints: [
          "洛伦兹力公式 F=qvB",
          "洛伦兹力不做功，提供向心力使粒子做圆周运动",
        ],
      },
      {
        id: "q-mg4-2",
        topicId: "topic-mg4",
        content:
          "一个质子以 $v=1\\times10^5\\,\\text{m/s}$ 的速度垂直射入 $B=0.1\\,\\text{T}$ 的匀强磁场，求质子做圆周运动的周期。（质子质量 $m=1.67\\times10^{-27}\\,\\text{kg}$，质子电荷 $e=1.6\\times10^{-19}\\,\\text{C}$）",
        solution:
          "解：洛伦兹力提供向心力：$qvB=\\frac{mv^2}{r}$\n\n半径 $r=\\frac{mv}{qB}=\\frac{1.67\\times10^{-27}\\times1\\times10^5}{1.6\\times10^{-19}\\times0.1}=\\frac{1.67\\times10^{-22}}{1.6\\times10^{-20}}\\approx1.04\\times10^{-2}\\,\\text{m}$\n\n周期 $T=\\frac{2\\pi r}{v}=\\frac{2\\pi m}{qB}=\\frac{2\\times3.14\\times1.67\\times10^{-27}}{1.6\\times10^{-19}\\times0.1}\\approx6.55\\times10^{-7}\\,\\text{s}$\n\n注意：周期 $T=\\frac{2\\pi m}{qB}$ 与速度无关，只取决于质量、电荷量和磁感应强度。",
        difficulty: 3,
        hints: ["先求圆周运动半径", "周期 T=2πm/(qB)，注意周期与速度无关"],
      },
    ],
  },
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
      {
        id: "q-mg5-2",
        topicId: "topic-mg5",
        content:
          "一个面积为 $0.1\\,\\text{m}^2$ 的单匝矩形线圈，在 $0.2\\,\\text{s}$ 内匀强磁场的磁感应强度从 $0.5\\,\\text{T}$ 均匀增大到 $1.5\\,\\text{T}$，线圈平面与磁场方向垂直。求线圈中的感应电动势。",
        solution:
          "解：磁通量变化 $\\Delta\\Phi=\\Delta B\\cdot S=(1.5-0.5)\\times0.1=0.1\\,\\text{Wb}$\n\n由法拉第电磁感应定律：$\\varepsilon=\\frac{\\Delta\\Phi}{\\Delta t}=\\frac{0.1}{0.2}=0.5\\,\\text{V}$",
        difficulty: 2,
        hints: ["磁通量 Φ=BS，磁通量变化量 ΔΦ=ΔB·S", "法拉第定律 ε=ΔΦ/Δt"],
      },
    ],
  },
];
