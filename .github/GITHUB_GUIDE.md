# GitHub 使用指南

欢迎来到 TinyPic 的 GitHub 仓库！本指南将帮助你了解如何使用本仓库的各个功能。

## 📋 目录结构

```
.github/
├── ISSUE_TEMPLATE/          # Issue 模板
│   ├── bug_report.md       # Bug 报告模板
│   └── feature_request.md  # 功能请求模板
└── PULL_REQUEST_TEMPLATE.md # PR 模板

├── CONTRIBUTING.md         # 贡献指南
├── CODE_OF_CONDUCT.md     # 社区行为准则
├── SECURITY.md             # 安全政策
├── CHANGELOG.md            # 变更日志
├── LICENSE                 # MIT 许可证
└── README.md              # 项目简介
```

## 🐛 报告问题

### 使用 Bug Report 模板

1. 点击 [Issues](https://github.com/dizzychen/tinypic/issues)
2. 点击 **New Issue**
3. 选择 **Bug report** 模板
4. 填写相关信息

### 提交高质量的 Bug 报告

好的 Bug 报告应该包含：

- **清晰的标题** - 简洁描述问题
- **环境信息** - OS、浏览器版本、Node.js 版本
- **重现步骤** - 具体的操作步骤
- **预期结果 vs 实际结果** - 对比说明
- **截图或日志** - 提供视觉证据

## 💡 建议功能

### 使用 Feature Request 模板

1. 点击 [Issues](https://github.com/dizzychen/tinypic/issues)
2. 点击 **New Issue**
3. 选择 **Feature request** 模板
4. 描述你的想法

### 好的功能建议包括

- **明确的使用场景** - 为什么需要这个功能
- **预期的行为** - 功能应该如何工作
- **可能的实现方案** - 你的想法（可选）
- **优先级** - 功能对你的重要程度

## 🔀 提交 Pull Request

### 基本流程

```bash
# 1. Fork 项目
# （点击 GitHub 右上角的 Fork 按钮）

# 2. 克隆你的 fork
git clone https://github.com/your-username/tinypic.git
cd tinypic

# 3. 添加上游仓库
git remote add upstream https://github.com/dizzychen/tinypic.git

# 4. 创建新分支
git checkout -b feat/amazing-feature

# 5. 做出更改并提交
git add .
git commit -m "feat: add amazing feature"

# 6. 推送到你的 fork
git push origin feat/amazing-feature

# 7. 在 GitHub 上创建 Pull Request
```

### PR 命名规范

遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

- `feat:` - 新功能
- `fix:` - Bug 修复
- `docs:` - 文档更新
- `style:` - 代码格式
- `refactor:` - 代码重构
- `perf:` - 性能优化
- `test:` - 测试相关
- `chore:` - 其他更改

### PR 检查清单

提交 PR 前，请确认：

- [ ] 代码遵循项目风格
- [ ] 已本地测试
- [ ] 提交信息清晰
- [ ] 更新了相关文档
- [ ] 添加了必要的测试

## 📝 Labels 说明

| Label | 说明 |
|-------|------|
| `bug` | 已确认的 bug |
| `enhancement` | 功能请求或改进 |
| `documentation` | 文档相关 |
| `good-first-issue` | 适合新手的问题 |
| `help-wanted` | 需要帮助 |
| `in-progress` | 正在进行中 |
| `priority-high` | 高优先级 |
| `priority-low` | 低优先级 |
| `duplicate` | 重复的 issue |
| `wontfix` | 不会修复 |

## 🔍 搜索和筛选

### 常用搜索

```
# 搜索开放的 bug
is:open label:bug

# 搜索需要帮助的 issue
is:open label:help-wanted

# 搜索由你创建的 PR
is:pr author:@me

# 搜索审查中的 PR
is:pr review-requested:@me
```

## 🤝 讨论

### GitHub Discussions

对于一般性讨论，请使用 [Discussions](https://github.com/dizzychen/tinypic/discussions)：

- **Announcements** - 项目公告
- **General** - 一般讨论
- **Q&A** - 问答
- **Ideas** - 想法交流

## 📊 Insights

### 查看项目统计

- [Pulse](https://github.com/dizzychen/tinypic/pulse) - 最近活动
- [Contributors](https://github.com/dizzychen/tinypic/graphs/contributors) - 贡献者统计
- [Traffic](https://github.com/dizzychen/tinypic/graphs/traffic) - 访问统计
- [Forks](https://github.com/dizzychen/tinypic/network/members) - Fork 统计

## 🔗 有用的链接

- [主仓库](https://github.com/dizzychen/tinypic)
- [Issues](https://github.com/dizzychen/tinypic/issues)
- [Pull Requests](https://github.com/dizzychen/tinypic/pulls)
- [Releases](https://github.com/dizzychen/tinypic/releases)
- [Discussions](https://github.com/dizzychen/tinypic/discussions)
- [Projects](https://github.com/users/dizzychen/projects)

## 📬 联系我们

- 📧 邮件: [dizzychen@example.com](mailto:dizzychen@example.com)
- 🐦 Twitter: [@dizzychen](https://twitter.com/dizzychen)
- 💬 微信讨论群: 联系维护者获取

## ⭐ 支持项目

喜欢 TinyPic？请给我们一个 Star！

```bash
# 如果你通过命令行使用，可以这样做：
open "https://github.com/dizzychen/tinypic"
# 然后点击右上角的 ⭐ Star 按钮
```

---

感谢你对 TinyPic 的关注和支持！🎉
