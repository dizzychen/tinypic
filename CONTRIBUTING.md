# 贡献指南

感谢你对 TinyPic 项目的兴趣！欢迎为这个项目贡献代码。

## 如何贡献

### 报告 Bug

如果你发现了 bug，请通过 [GitHub Issues](https://github.com/dizzychen/tinypic/issues) 报告它。在报告之前，请：

1. 检查是否已有相同或相似的 issue
2. 提供详细的重现步骤
3. 说明你的环境信息（操作系统、浏览器版本等）
4. 如果可能，提供截图或视频

### 建议新功能

我们欢迎功能建议！请通过 [GitHub Discussions](https://github.com/dizzychen/tinypic/discussions) 分享你的想法。

### 提交代码

#### 开发流程

1. **Fork 项目** - 点击 GitHub 右上角的 Fork 按钮
2. **克隆仓库** - `git clone https://github.com/your-username/tinypic.git`
3. **创建分支** - `git checkout -b feature/your-feature-name`
4. **进行修改** - 在你的分支上工作
5. **提交更改** - `git commit -m "描述你的更改"`
6. **推送分支** - `git push origin feature/your-feature-name`
7. **创建 Pull Request** - 在 GitHub 上打开 PR，描述你的更改

#### 代码规范

##### JavaScript/TypeScript

- 使用 2 个空格进行缩进
- 变量和函数使用 `camelCase`
- 组件使用 `PascalCase`
- 常量使用 `UPPER_SNAKE_CASE`
- 添加类型注解（在 TypeScript 文件中）
- 避免使用 `any` 类型

##### Vue 组件

- 遵循 [Vue.js 官方风格指南](https://vuejs.org/guide/scaling-up/sfc.html)
- 使用 `<script setup>` 语法（Vue 3）
- 添加必要的注释说明复杂逻辑

##### CSS

- 使用 Tailwind CSS 进行样式编写
- 避免硬编码的颜色和尺寸
- 使用语义化的类名

#### 提交规范

请遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <subject>

<body>

<footer>
```

类型包括：
- **feat**: 新功能
- **fix**: Bug 修复
- **docs**: 文档变更
- **style**: 代码风格变更（不影响代码逻辑）
- **refactor**: 代码重构
- **perf**: 性能优化
- **test**: 添加或修改测试
- **chore**: 构建、依赖或工具变更

示例：
```
feat(upload): 添加文件拖拽上传功能

- 支持多文件同时拖拽
- 添加拖拽区域高亮效果
- 改进错误提示信息

Closes #123
```

### Pull Request 流程

1. **更新分支** - 从主分支拉取最新代码
2. **本地测试** - 运行 `npm run dev` 进行本地测试
3. **运行检查** - 确保代码通过 linter 和测试
4. **编写描述** - 清晰描述 PR 的目的和改动内容
5. **等待审查** - 我们会尽快审查你的 PR

#### PR 描述模板

```markdown
## 描述
简洁地描述这个 PR 的目的。

## 相关 Issue
修复 #（issue）

## 类型
- [ ] Bug 修复
- [ ] 新功能
- [ ] 文档更新
- [ ] 其他

## 变更清单
- [ ] 我已阅读了贡献指南
- [ ] 我的代码遵循了代码规范
- [ ] 我已添加了必要的测试
- [ ] 我已更新了相关文档
- [ ] 我的变更不会产生新的警告

## 测试方法
描述你如何测试了这些变更。

## 截图（如适用）
添加相关的截图或 GIF。
```

## 设置开发环境

### 要求

- Node.js >= 16.0.0
- npm >= 8.0.0 (或 pnpm, yarn)

### 安装步骤

```bash
# 克隆仓库
git clone https://github.com/your-username/tinypic.git
cd tinypic

# 安装依赖
npm run install:all

# 启动开发服务
npm run dev

# 访问应用
# 前端: http://localhost:3000
# 后端 API: http://localhost:3004
```

### 构建与测试

```bash
# 构建前端和后端
npm run build

# 运行前端测试
cd frontend && npm test

# 运行后端测试
cd backend && npm test

# 查看代码覆盖率
cd frontend && npm run test:coverage
```

## 社区

- **讨论** - 在 [GitHub Discussions](https://github.com/dizzychen/tinypic/discussions) 中交流想法
- **问题** - 通过 [GitHub Issues](https://github.com/dizzychen/tinypic/issues) 报告问题
- **工作区** - 参考项目中的 GitHub Projects 了解开发进度

## 许可证

通过贡献代码，你同意你的代码将在 MIT 许可证下发布。

## 行为准则

请注意本项目采用了我们的 [行为准则](./CODE_OF_CONDUCT.md)。参与该项目即表示你同意遵守其条款。

---

感谢你的贡献！🎉
