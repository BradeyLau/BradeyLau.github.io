# BradeyLau 个人主页

基于 React 19 + TypeScript + Vite 的个人主页，含 WebGL 交互效果与独立的事记页面。工程按规范分层重构，功能等价原站。

## 分支与部署

- **单一分支 `main`**：源码与配置都在这里，不保留产物分支。
- **GitHub Pages**：push 到 `main` 触发 Actions，构建后由官方 `actions/deploy-pages` 发布。Pages 的 build_type 为 `workflow`。

线上地址：https://bradeylau.github.io/ （主页）、https://bradeylau.github.io/timeline.html （事记）

## 目录结构

```
.
├── src/
│   ├── config/        # 站点配置：文案、链接、主题色、宠物台词、事记数据
│   ├── hooks/         # 自定义 hooks：主题、动效偏好、音乐、滚动入场
│   ├── lib/           # 通用工具：WebGL、颜色、数学、跨页链接
│   ├── shaders/       # GLSL 着色器：头像、点阵、边框
│   ├── styles/        # 全局样式：设计令牌 + 主样式 + 事记页样式
│   ├── components/    # 展示与特效组件
│   ├── App.tsx        # 主页根组件
│   ├── main.tsx       # 主页入口
│   └── timeline-main.tsx / TimelinePage.tsx  # 事记页入口与根组件
├── public/            # 静态资源：avatar.jpg / bgm.mp3 / giraffe.ico
├── .github/workflows/ # Pages 部署工作流
├── index.html         # 主页 HTML 入口
├── timeline.html      # 事记页 HTML 入口
├── package.json
├── tsconfig.json
├── vite.config.ts     # 双入口多页面配置
└── vercel.json
```

## 工程规范

- **配置集中**：个人文案、链接、主题色、事记数据统一放在 `src/config/`，改内容不用翻组件。
- **工具复用**：着色器编译、颜色转换、缓动函数从三个组件里抽出，统一到 `src/lib/`。
- **着色器分离**：GLSL 从组件中移到 `src/shaders/`，组件只保留逻辑。
- **Hooks 化**：明暗主题、减少动效偏好、音乐、滚动入场各自独立成 hook。
- **风格统一**：全项目采用无分号、单引号、`type` 优先的一致性风格。
- **多页面**：主页与事记页是两个独立静态入口，刷新子页不会 404。

## 本地开发

```bash
npm install
npm run dev        # 开发服务器
npm run typecheck  # 仅类型检查
npm run build      # 类型检查 + 构建，产物在 dist/
npm run preview    # 预览构建产物
```

## 自定义

- 个人信息：`src/config/site.ts`（姓名、链接、主题色）
- 关于区文案：`src/config/content.ts`
- 小猫台词：`src/config/pet.ts`
- 事记条目：`src/config/timeline.ts`（按年份降序，越靠上的年份越新；`image` 留空显示占位框）
