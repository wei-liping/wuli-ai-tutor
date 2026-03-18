task1

# Role
你是一个资深的产品架构师和前端开发工程师。请帮我将提供的高保真移动端 HTML 原型 (`WuLi-AI.html`) 重构为一个响应式的桌面端/Web 端单页应用（SPA），并确保其可以直接部署到 GitHub Pages 上。

# Context & Source Material
我提供了一个基于移动端交互的单文件 HTML 原型，包含了大量精美的 CSS 变量（Apple 风格）、毛玻璃效果、交互图表和知识树。现在的目标是将其转换为一个适合 PC/平板 访问的 Web 版应用。

# Architecture & Layout Requirements
请使用前端工程化标准结构（推荐使用 Vite + Vanilla JS 或 Vite + React/Vue 3，由你决定最适合保持原有 CSS 体系的方案）进行重构，并满足以下布局要求：

1. **整体布局 (Responsive Web Layout)**：
   - 移除原有的 `phone-container` (iPhone 手机外壳) 限制，让应用铺满整个浏览器窗口。
   - **左侧边栏 (Sidebar)**：将原先的底部导航栏（Bottom Tab Bar）提取为固定的左侧边栏。包含三个主要菜单：首页（解题）、错题攻克、我的档案。要求带有激活状态的 UI 区分。
   - **主内容区 (Main Content)**：占据右侧的全部空间，用于展示各个栏目的核心内容。

2. **顶部状态栏 / 大模型配置区 (Top Header) - 重点参考**：
   - 请参考这个网站的顶部交互设计：`https://wei-liping.github.io/chat-lock-debugger/`
   - 在主内容区的顶部实现一个横向排列的配置栏，包含以下元素：
     ① **API Base URL**（可选填写，支持代理地址配置）
     ② **API Key 输入框**（类型为 password，支持明文/密文切换）
     ③ **模型选择下拉菜单**（如：GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro）
     ④ **保存提示/按钮**
   - **核心约束**：用户的配置必须实时持久化保存到浏览器的 `localStorage` 中。页面初始化时需要自动读取并回显。

3. **核心页面重构 (Home Page Refactor)**：
   - **完全替换现有首页**：将原先首页的“学习记录”移至次要位置。
   - **新版首页核心交互**：将原代码中隐藏在悬浮按钮（FAB）里的拍照解题、相册选择、文字输入功能提取出来，作为首页的**默认主视图**。设计一个宽屏友好的上传拖拽区域和输入框，让用户一进入网站就能立刻输入题目或疑问。

4. **保留原有高价值资产**：
   - 必须完整保留 `:root` 中的 CSS Tokens（颜色、间距、动画曲线等）。
   - 必须保留 `visual-explain` (可视化讲解中的 SVG 图表交互) 和 `knowledge` (知识树的拖拽缩放) 的核心逻辑和样式，使其在宽屏下依然可用且居中显示。

# Deployment Requirements
1. 项目必须能够顺利打包为纯静态文件。
2. 因为要部署到 GitHub Pages，如果是 SPA 路由，请确保使用 Hash 路由（HashRouter），避免刷新出现 404 问题。

# Execution Steps
1. 先向我简述你的技术栈选择和组件拆分方案。
2. 初始化项目结构，并将原生的 CSS 和 JS 逻辑模块化。
3. 实现基础布局（左侧边栏 + 参考链接样式的顶部配置区 + 主内容区）。
4. 实现本地 `localStorage` 的 API 配置持久化逻辑。
5. 重构首页逻辑，实现题目输入的主 UI 界面。
6. 迁移错题本、可视化讲解和知识档案页面逻辑。


task2
# AI Integration & Prompt Engineering (大模型交互层)
这个应用不仅仅是一个静态 UI，它是一个“切片化”的 AI 物理导师。请在项目中创建一个专门的 LLM 服务层（例如 `src/services/llmService.js`），利用保存在 `localStorage` 中的 API 配置发起真正的流式（Streaming）或非流式请求。

为了实现原型的交互效果，请在代码中预设并封装好以下 **System Prompts（系统提示词）** 逻辑：

1. **AI 导师人设 (Persona)**：
   - 设定 System Prompt 为：“你是一个幽默、有耐心且极其专业的初高中物理导师。你精通苏格拉底式提问法，绝对不直接给出最终答案，而是通过生活化比喻、引导性提问，一步步启发学生。”

2. **切片化讲题结构 (Slice-based Explanation)**：
   - 当用户上传题目（文本/图片）后，要求大模型返回 **结构化的 JSON 数据**（或使用 Function Calling/Tools 确保输出格式），以便前端渲染到对应的 UI 卡片中。
   - 必须要求模型输出以下字段结构：
     - `insight`: 用一两句简短的“金句”或“生活中的例子”点破核心概念（对应原型中的“金句讲解”UI）。
     - `step_by_step`: 分解步骤的数组，每一步只讲一个逻辑点。
     - `formula`: 提取出的核心物理公式（使用 LaTeX 格式，前端将用 MathJax/KaTeX 渲染）。
     - `encouragement`: 根据题目的难度，给出一句符合当前情境的鼓励语。
     - `options`: 给用户的后续交互建议（例如："举个生活中的例子", "没看懂公式", "我来算算"），前端据此生成底部的交互按钮。

3. **动态上下文注入 (Dynamic Context)**：
   - 编写一个方法，根据用户当前的“学习状态”动态组装 Prompt。
   - 例如，如果是在“错题本”中点击“查看解析”，提示词需要加入：`"用户刚才在做这道题时犯了错，他的错误答案是 ${wrong_answer}。请先进行【错因诊断】，再给出解析。"`
   - 如果用户点击了“没太懂，能举个生活中的例子吗？”，提示词需要变更为：`"用户未能理解上一步的物理概念，请完全抛开公式，仅使用日常生活中最常见的场景（如骑车、坐电梯、切菜等）打一个比方。"`

# Action Items for LLM Service
1. 引入对应的网络请求库（如原生 `fetch` 或 `axios`），封装统一的 `askAI(messages, config)` 方法。
2. 在该服务中暴露不同场景的调用接口，如 `analyzeQuestion(image/text)`, `generateExample()`, `diagnoseError(question, wrongAnswer)`。
3. 请在代码注释中详细写出你设计的完整 System Prompt 模板。
