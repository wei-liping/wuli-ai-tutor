# 悟理 (WuLi-AI) 🚀

> **你的 24/7 苏格拉底式物理私教 | Heuristic Physics Tutor**
> 
> 旨在通过启发式引导，将“解题”转化为“理解”，帮助学生从根本上克服物理学习中的畏难情绪。

<p align="left">
  <img src="https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TailwindCSS-4.0-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="TailwindCSS" />
  <img src="https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
</p>

[🌐 在线体验](https://wei-liping.github.io/wuli-ai-tutor/) | [📖 使用文档](#-使用指南) | [🛠️ 部署指南](#-快速部署) | [🧠 核心理念](#-核心理念)

---

### 🎯 项目核心 (Highlights)

| 🧠 启发式引导 | 📐 模型化思维 | 🔄 变式演练 | 📈 记忆追踪 |
| :---: | :---: | :---: | :---: |
| 拒绝直给答案，苏格拉底式对话 | 优先进行模型抽象，而非套用公式 | 针对薄弱点自动生成变式题 | Anki 式复习周期管理 |

---

### ❓ 学习痛点 (Why WuLi-AI?)

在传统物理学习或普通 AI 工具中，学生常面临：

```text
┌──────────────────────────────────────────────────────────────────────────┐
│  "这道物理题我看答案都看不懂，根本不知道第一步那个受力分析是怎么想到的..."     │
│  "AI 直接给了我完整的解答，但我换个情境还是不知道该用哪个公式..."             │
│  "物理概念太抽象了，我看书能懂，一做题就懵..."                              │
└──────────────────────────────────────────────────────────────────────────┘
```

**WuLi-AI** 通过**强反馈循环**解决这些问题：

| 现象 (Phenomenon) | 根源 (Root Cause) | WuLi-AI 的对策 (Strategy) |
| :--- | :--- | :--- |
| **步骤断层** | 忽略了文字到物理模型的转换 | **模型先行**：第一步强制进行物理模型抽象 |
| **虚假理解** | 被动接受答案而非主动推演 | **分步确认**：每一步必须点击“懂了”才继续 |
| **举一反三难** | 缺乏针对特定疑惑的训练 | **变式生成**：针对反馈中的“没懂”生成个性化题目 |

---

### 🧠 核心理念 (Theoretical Core)

我们的教学逻辑基于**“学习三部曲”**模型：

```text
       [ 1. 模型抽象 ]
            /  \
           /    \
  [ 2. 逻辑递进 ] —— [ 3. 闭环验证 ]
```

1.  **模型抽象 (Model Abstraction)**：将复杂的题目描述转化为“小球”、“匀加速”、“点电荷”等标准物理模型。
2.  **逻辑递进 (Logical Steps)**：将长链路解题拆解为学生可消化的微小逻辑单元。
3.  **闭环验证 (Closed-loop Validation)**：通过变式训练（Variant Training）确认学生是否实现了真正的知识内化。

---

### 🛠️ 架构流程 (Architecture)

WuLi-AI 的核心逻辑流如下：

```text
[ 用户输入题目/图片 ] 
       │
       ▼
[ AI 识别并进行模型抽象 ] ◄──────┐
       │                       │
       ▼                       │
[ 分步逻辑讲解 (Step-by-step) ]  │ (没听懂)
       │                       │
       ├─[ 点击：懂了 ] ──► [ 下一步讲解 ]
       │
       └─[ 点击：没懂 ] ──► [ 针对性重讲 ] ──► [ 生成变式题存入记录 ]
                                                     │
                                                     ▼
                                            [ Anki 复习计划 (Record) ]
```

---

### 📖 使用指南

#### 1. 获得新知 (Tutor Mode)
- **多模态输入**：支持直接拍摄或上传物理题目图片。
- **对话节奏**：AI 会停在关键步骤，询问“懂了没”。
- **精细反馈**：点击“没明白”时，AI 会降低解释难度并举例说明。

#### 2. 学习记录 (Review Mode)
- **个性化题库**：这里存储的不是原题，而是为你量身定做的**变式题**。
- **掌握度反馈**：根据 Anki 算法调整复习间隔，直到你完全掌握该薄弱点。

#### 3. 知识技能树 (Upcoming)
- 可视化展示你的物理能力版图。

---

### 🚀 快速部署

#### A. 本地运行
```bash
# 克隆仓库
git clone https://github.com/wei-liping/wuli-ai.git

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

#### B. 部署到 GitHub Pages
1. Fork 本仓库。
2. 在 GitHub 仓库设置中，将 **Pages** 数据源改为 **GitHub Actions**。
3. 推送任何代码到 `main` 分支即可自动上线。

---

### ⚙️ 配置说明 (Configuration)

为了获得最佳的物理启发式教学体验，建议使用逻辑推理能力较强（Reasoning-heavy）的模型。您可以在应用侧边栏的“设置”中配置以下项：

#### 1. 核心配置项
| 配置项 | 说明 | 示例 |
| :--- | :--- | :--- |
| **API Key** | 你的大模型服务密钥 | `sk-xxxx...` |
| **Base URL** | 接口地址（支持中转） | `https://api.openai.com/v1` |
| **模型名称** | 建议选择具备强逻辑或多模态能力的模型 | `gpt-4o`, `deepseek-reasoner` |

#### 2. 推荐 API 供应商 (API Providers)

你可以从以下主流平台获取 API Key。由于物理问题涉及公式渲染和逻辑推导，我们根据测试结果给出了推荐建议：

| 类型 | 供应商 | 推荐模型 (Model) | 获取方式 (Console) | 特点 |
| :--- | :--- | :--- | :--- | :--- |
| **国产首选** | **DeepSeek** | `deepseek-reasoner` | [DeepSeek 开放平台](https://platform.deepseek.com/) | **极高性价比**，R1 模型逻辑推理极强 |
| **国内大厂** | **通义千问** | `qwen-max` | [阿里云 DashScope](https://dashscope.console.aliyun.com/) | 综合素质稳健，对中文物理概念理解好 |
| **长文本/逻辑** | **Kimi** | `moonshot-v1-8k` | [Moonshot AI](https://platform.moonshot.cn/) | 对复杂背景题目的上下文处理优秀 |
| **多模态强项** | **智谱 AI** | `glm-4v-plus` | [智谱 BigModel](https://open.bigmodel.cn/) | 图片识别能力强，适合直接拍题上传 |
| **国际顶尖** | **OpenAI** | `gpt-4o` | [OpenAI Platform](https://platform.openai.com/) | 行业标杆，多模态与逻辑最均衡 |
| **深度推演** | **Anthropic** | `claude-3-5-sonnet` | [Anthropic Console](https://console.anthropic.com/) | 解释语调最接近真人老师，极具启发性 |

> **💡 小贴士**：
> - 如果您在中国大陆使用，建议优先选择 **DeepSeek** 或 **通义千问**，响应速度快且无需特殊网络环境。
> - 本项目支持 OpenAI 兼容格式，如果您使用 OneAPI 或第三方中转服务，请修改 `Base URL` 即可。

---

### 🛠️ 技术栈 (Tech Stack)

- **UI**: React 19 + Framer Motion (细腻的交互反馈)
- **Styling**: Tailwind CSS 4.0
- **Math**: KaTeX + React Markdown (完美的公式渲染)
- **Icons**: Lucide React
- **Logic**: Socratic Prompt Engineering (核心灵魂)

---

### 📄 开源协议

本项目采用 [MIT License](LICENSE) 协议。

---

<p align="center">
  物理不难，只要你学会了“悟理”。
</p>
