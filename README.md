# 记账软件

一款简洁易用的网页版记账软件，使用 React + Ant Design 开发。

## 功能特性

- 💰 **记录收入和支出
- 📊 统计收入、支出和结余
- 📅 按日期记录账单
- 🏷️ 支持多种分类
- 💾 数据本地存储（localStorage）
- 📱 响应式设计，支持移动端

## 技术栈

- React 18
- Vite
- Ant Design 5
- @ant-design/icons

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:3000 即可使用。

### 生产构建

```bash
npm run build
```

构建产物会生成在 `dist` 目录中。

### 预览构建

```bash
npm run preview
```

## 部署到 GitHub Pages

1. 在 GitHub 上创建一个新仓库
2. 将代码推送到 GitHub 仓库
3. 在仓库设置中启用 GitHub Pages，选择 `gh-pages` 分支或使用 `dist` 目录

## 使用说明

1. 选择收入或支出类型
2. 选择相应的分类
3. 输入金额
4. 选择日期
5. 可选：添加备注
6. 点击「添加记录」保存

所有数据会自动保存到浏览器本地存储中。