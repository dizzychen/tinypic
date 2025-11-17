# 🖼️ TinyPic - 在线图片压缩工具

一个高效、易用的在线图片压缩工具，类似 TinyPNG，支持 JPEG、PNG、WebP 格式的图片压缩。

## ✨ 特性

- 🚀 **高效压缩**: 使用 Sharp 引擎，提供优质的图片压缩效果
- 📱 **响应式设计**: 完美适配桌面端和移动端
- 🎯 **批量处理**: 支持同时上传和压缩多张图片
- 👀 **实时预览**: 压缩前后对比预览，直观查看压缩效果
- 🔧 **自定义设置**: 可调节压缩质量和输出格式
- 🌐 **中文支持**: 完美支持中文文件名
- ⚡ **快速响应**: 本地处理，无需上传到第三方服务

## 🛠️ 技术栈

### 前端
- **Vue 3** + **TypeScript** - 现代化前端框架
- **TDesign Vue Next** - 企业级 UI 组件库
- **Vite** - 快速构建工具
- **Tailwind CSS** - 实用优先的 CSS 框架

### 后端
- **Node.js** + **Express** - 服务端框架
- **Sharp** - 高性能图片处理库
- **Multer** - 文件上传中间件

## 📦 安装和运行

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0

### 快速开始

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd tinypic
   ```

2. **安装依赖**
   ```bash
   npm run install:all
   ```

3. **启动开发服务**
   ```bash
   npm run dev
   ```

4. **访问应用**
   - 前端: http://localhost:3000
   - 后端 API: http://localhost:3004

### 构建生产版本

```bash
# 构建前端和后端
npm run build

# 启动生产服务
npm start
```

## 🎯 使用方法

1. **上传图片**: 点击上传区域或拖拽图片文件
2. **设置参数**: 调整压缩质量（1-100）和输出格式
3. **开始压缩**: 点击"开始压缩"按钮
4. **预览结果**: 查看压缩前后的对比效果
5. **下载图片**: 单独下载或批量下载所有压缩图片

## 📁 项目结构

```
tinypic/
├── frontend/                 # 前端应用
│   ├── src/
│   │   ├── components/      # Vue 组件
│   │   ├── services/        # API 服务
│   │   ├── types/          # TypeScript 类型定义
│   │   └── ...
│   └── ...
├── backend/                 # 后端 API
│   ├── src/
│   │   ├── routes/         # 路由定义
│   │   ├── services/       # 业务逻辑
│   │   ├── middleware/     # 中间件
│   │   ├── utils/          # 工具函数
│   │   └── server.js       # 服务入口
│   ├── uploads/            # 原始图片存储
│   └── compressed/         # 压缩图片存储
└── ...
```

## 🔧 配置说明

### 环境变量

创建 `.env` 文件进行环境配置：

```env
# 后端配置
PORT=3004
NODE_ENV=development

# 前端配置
VITE_API_BASE_URL=http://localhost:3004
```

### 压缩参数

- **质量范围**: 1-100（推荐 60-80）
- **支持格式**: JPEG、PNG、WebP
- **文件大小限制**: 50MB
- **批量上传限制**: 最多 10 个文件

## 🚀 部署

### Docker 部署

```bash
# 构建镜像
docker build -t tinypic .

# 运行容器
docker run -p 3004:3004 tinypic
```

### 传统部署

1. 构建项目: `npm run build`
2. 上传构建文件到服务器
3. 安装生产依赖: `npm install --production`
4. 启动服务: `npm start`

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

- [Sharp](https://sharp.pixelplumbing.com/) - 高性能图片处理
- [TDesign](https://tdesign.tencent.com/) - 优秀的 UI 组件库
- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架

---

**TinyPic** - 让图片压缩变得简单高效 ✨