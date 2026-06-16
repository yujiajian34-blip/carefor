# 慢慢认识 MVP

一个面向 i 人的低压力社交平台本地 MVP。当前版本使用 React + TypeScript + Vite、本地 mock 数据和 localStorage，不接后端、不接真实 AI。

## 运行

```powershell
npm.cmd install --cache .npm-cache
npm.cmd run dev -- --port 5173
```

打开：

```text
http://127.0.0.1:5173/
```

## 生产构建

```powershell
npm.cmd run build
npm.cmd run serve
```

生产预览默认地址：

```text
http://127.0.0.1:5174/
```

## 已实现

- AI 分身问卷创建与 localStorage 保存
- 3 个内置模拟 AI 分身
- 模拟 AI 互聊与匹配摘要
- 真人慢聊申请状态
- 真人慢聊页面、低压力输入和 AI 温和润色
- 心事墙发布、点赞、共鸣
- 私密回应申请、通过、拒绝与 1 对 1 私密回应
- 心事风险提示、举报入口和危机求助提示
- 一个人生活知识库
- 知识库搜索和话术一键复制
- 隐私与安全说明、本地 Demo 数据清空
- 响应式中文界面

## 说明

当前 AI 对话为规则模拟，页面中已标注“模拟 AI 生成”。后续可以把 `src/mockData.ts` 中的生成逻辑替换成真实模型 API。
