# Weather App - 天气预报应用

一个基于 Vue 3 + TypeScript + Pinia 构建的天气预报应用，提供实时天气、空气质量、日出日落等信息展示。

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **TypeScript** - 类型安全的 JavaScript 超集
- **Pinia** - Vue 3 官方推荐的状态管理库
- **Vite** - 下一代前端构建工具
- **Axios** - HTTP 客户端
- **Mitt** - 轻量级事件总线
- **QWeather Icons** - 和风天气图标库

## 功能特性

- 实时天气展示（温度、天气状况、体感温度等）
- 空气质量监测（PM2.5、SO2、NO2、O3 等污染物）
- 日出日落时间
- 相对湿度、气压、能见度
- 城市搜索与收藏，支持点击快速切换
- 未来天气预报
- 响应式设计，支持移动端和桌面端


## 安装与运行

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```
### 配置环境变量

1. 复制项目根目录的 `.env.example` 文件，重命名为 `.env.local`
2. 前往 [和风天气官网](https://dev.qweather.com/) 申请免费 API Key
3. 在 `.env.local` 中填入你的密钥：

```env
VITE_WEATHER_KEY=你的和风天气API密钥
VITE_WEATHER_API_BASE=你的和风天气API Host
```

### 开发环境运行

```bash
npm run dev
```

### 生产环境构建

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## API 说明

本项目使用和风天气 API (QWeather) 获取天气数据，包括：

- 城市搜索 API
- 实时天气 API
- 7天天气预报 API
- 空气质量 API
- 日出日落 API

## 组件通信

- **Pinia Store**: 用于全局状态管理（城市名称、城市ID等）
- **Mitt Event Bus**: 用于兄弟组件、任意组件之间的通信

## 响应式设计

- 桌面端：1200px+ 大屏展示
- 平板端：768px - 1199px 适配
- 移动端：< 768px 适配

## 许可证

仅学习交流使用
