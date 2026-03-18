# 悟理 (WuLi-AI) 物理学习助手

**悟理 (WuLi-AI)** 是一款基于 AI 的物理学习辅助工具，旨在通过苏格拉底式的引导教学，帮助学生深入理解物理概念，而非直接给出答案。它能针对学生的具体疑惑点生成个性化的变式训练，实现真正的“举一反三”。

---

## 🌐 在线体验

🚀 **点击访问：[悟理 WuLi-AI 官方预览版](https://wei-liping.github.io/wuli-ai-tutor/)**

*注：由于是静态部署，您需要自备 API Key 在应用设置中进行配置。*

---

## 🚀 快速开始

### 1. 本地开发环境准备
确保您已安装 [Node.js](https://nodejs.org/) (推荐 v18+)。

```bash
# 安装项目依赖
npm install

# 启动开发服务器
npm run dev
```
访问浏览器中显示的本地地址（通常是 `http://localhost:5173`）。

### 2. 配置 AI 模型
1. 在应用侧边栏点击 **“设置”**。
2. 填写您的 OpenAI 或第三方兼容平台的 `API Key`、`Base URL` 和 `模型名称`。
3. 点击“保存”后，即可在“获得新知”栏目中开始对话。

---

## 📖 核心功能指南

- **获得新知 (Tutor)**：您可以直接向 AI 提问，或者上传物理题目图片。AI 会采用分步引导模式，每一步后都会确认您的理解程度。
- **学习记录 (Records)**：如果您在学习中表示了“没听懂”，AI 会针对您的特定疑惑点生成一道**变式题**。您可以在此栏目进行复习，并根据掌握程度调整复习周期（类似 Anki 记忆法）。
- **知识技能树 (Knowledge)**：*(规划中)* 可视化您的物理知识图谱。
- **错题本 (Mistakes)**：*(规划中)* 记录历史难点和薄弱环节。

---

## 🌐 部署到 GitHub Pages

项目已配置好自动化部署工作流，您只需三步即可上线：

1. **推送代码**：将代码推送到 GitHub 的 `main` 分支。
   ```bash
   git add .
   git commit -m "feat: setup auto deployment"
   git push origin main
   ```
2. **开启 GitHub Pages 服务**：
   - 进入 GitHub 仓库页面 -> **Settings** -> **Pages**。
   - 在 **Build and deployment** > **Source** 下，下拉选择 **GitHub Actions**。
3. **完成部署**：
   - 推送代码后，GitHub 会自动运行构建脚本。稍等 1-2 分钟，您就可以通过 `https://<your-username>.github.io/<repo-name>/` 访问您的项目了。

---

## 📁 项目结构说明

- `src/App.tsx`: 应用主逻辑与路由视图切换。
- `src/llm.ts`: 封装了 AI 接口调用逻辑，支持流式输出。
- `src/prompts.ts`: 核心 prompt 定义，决定了物理老师的角色逻辑。
- `src/components/`: 包含 UI 组件。
- `src/data/treeData.ts`: 知识树的数据定义。

---

## 🛠️ 技术栈

- **前端框架**: React 19 + TypeScript + Vite
- **样式**: Tailwind CSS 4.0
- **图标**: Lucide React
- **数学公式渲染**: KaTeX (支持 LaTeX)
- **动画**: Framer Motion
- **Markdown 解析**: React Markdown
