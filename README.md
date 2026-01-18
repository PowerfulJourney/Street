# Street 个人网站

一条街道，两种叙事：**JustUseless (仓库)** 与 **DivingAlbum (店铺)**

## 架构哲学

遵循《GEB》分形自指逻辑，每个模块都是整体的缩影。

## 目录结构

```
street/
├── theme.config.ts    # 全局物理与视觉变量
├── src/
│   ├── app/           # Next.js App Router 页面
│   ├── components/    # UI 组件库
│   └── lib/           # 工具函数
└── docs/              # 项目文档
```

## 文档规范

- 每个目录必须包含 `README.md`（3行以内）
- 每个文件头部必须包含三行注释：

```typescript
// Input: 该文件依赖的外部输入（配置文件、props、上下文）
// Output: 该文件对外提供的产出（组件、函数、类型）
// Pos: 该文件在整体架构中的定位与职责
```

| 标签 | 含义 | 示例 |
|-----|------|------|
| `Input` | 依赖什么 | `theme.config.ts`、`props`、`context` |
| `Output` | 产出什么 | `FrostedShutter 组件`、`工具函数` |
| `Pos` | 定位职责 | `共享容器组件`、`#1 仓库交互内容` |

## 协作规范

- 尽量使用中文沟通
- 协作过程中别忘记调用skill-creator实时更新`another-me`skill
- 协作过程中有较大的改动时别忘记更新`changelog.md`

## 技术栈

Next.js 15 (App Router) · Tailwind CSS · Framer Motion · Lucide React
