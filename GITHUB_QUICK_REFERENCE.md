# GitHub 快速参考卡片

## 🚀 立即开始

### 推送代码到 GitHub

```bash
cd /Users/dizzychen/code/D2C/tinypic

# 1. 添加远程仓库
git remote add origin https://github.com/USERNAME/tinypic.git

# 2. 重命名分支为 main（推荐）
git branch -M master main

# 3. 推送代码
git push -u origin main

# 4. 推送标签（如果有的话）
git push --tags
```

## 📝 常用命令

### 提交新代码

```bash
# 创建功能分支
git checkout -b feat/amazing-feature

# 做出更改后提交
git add .
git commit -m "feat: add amazing feature"

# 推送分支
git push origin feat/amazing-feature

# 在 GitHub 上创建 Pull Request
```

### 同步远程仓库

```bash
# 拉取最新代码
git fetch origin
git pull origin main

# 更新本地分支
git rebase origin/main
```

### 创建版本标签

```bash
# 创建标签
git tag -a v1.0.0 -m "Release v1.0.0"

# 推送标签到 GitHub
git push origin v1.0.0

# 推送所有标签
git push --tags
```

## 📦 开源文件清单

| 文件 | 描述 | 用途 |
|------|------|------|
| README.md | 项目介绍 | 项目主页显示 |
| LICENSE | MIT 许可证 | 开源协议 |
| CONTRIBUTING.md | 贡献指南 | 指导贡献者 |
| CODE_OF_CONDUCT.md | 行为准则 | 社区规范 |
| SECURITY.md | 安全政策 | 漏洞报告 |
| CHANGELOG.md | 变更日志 | 版本历史 |
| .github/ISSUE_TEMPLATE/ | Issue 模板 | 标准化反馈 |
| .github/PULL_REQUEST_TEMPLATE.md | PR 模板 | 标准化贡献 |

## 🏷️ GitHub Labels 标签

```
bug              - 已确认的 bug
enhancement      - 功能请求
documentation    - 文档相关
good-first-issue - 新手友好
help-wanted      - 需要帮助
in-progress      - 进行中
priority-high    - 高优先级
duplicate        - 重复问题
wontfix          - 不会修复
```

## 🔑 关键 URLs

| 功能 | URL |
|------|-----|
| 创建仓库 | https://github.com/new |
| Issues | https://github.com/USERNAME/tinypic/issues |
| Pull Requests | https://github.com/USERNAME/tinypic/pulls |
| Releases | https://github.com/USERNAME/tinypic/releases |
| Discussions | https://github.com/USERNAME/tinypic/discussions |
| Projects | https://github.com/USERNAME/projects |

## 💡 最佳实践

### 提交信息规范

```
feat(scope): 简短描述
fix(scope): 简短描述
docs(scope): 简短描述
style(scope): 简短描述
refactor(scope): 简短描述
perf(scope): 简短描述
test(scope): 简短描述
chore(scope): 简短描述

例如：
feat(upload): 添加文件拖拽功能
fix(api): 修复 null 引用错误
docs(readme): 更新快速开始部分
```

### Branch 命名规范

```
feature/xxx      - 新功能
bugfix/xxx       - 问题修复
hotfix/xxx       - 紧急修复
refactor/xxx     - 代码重构
docs/xxx         - 文档更新
chore/xxx        - 其他更改
```

### PR 审查检查表

- [ ] 代码遵循项目风格
- [ ] 测试已通过
- [ ] 文档已更新
- [ ] 提交信息清晰
- [ ] 无冲突
- [ ] 审查通过

## 🔐 安全建议

- ✅ 启用两因素认证（2FA）
- ✅ 使用 SSH 密钥而非密码
- ✅ 定期更新依赖包
- ✅ 监控 Dependabot 警告
- ✅ 不提交 `.env` 文件和密钥
- ✅ 启用分支保护规则

## 📊 GitHub Actions 工作流示例

```yaml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [16.x, 18.x]
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
      
      - run: npm run install:all
      - run: npm test
      - run: npm run build
```

## 📞 常见问题

### Q: 如何更改默认分支？
A: Settings → Branches → Default branch

### Q: 如何删除分支？
A: `git push origin --delete branch-name`

### Q: 如何回滚提交？
A: `git revert COMMIT_ID` 或 `git reset --hard COMMIT_ID`

### Q: 如何合并分支？
A: `git merge feature-branch` 或通过 GitHub PR

### Q: 如何处理合并冲突？
```bash
# 1. 解决冲突
# 2. git add .
# 3. git commit -m "Merge: resolve conflicts"
# 4. git push
```

## 🎯 开源推广

```bash
# 在以下平台推广项目：
- Product Hunt: https://www.producthunt.com/
- Hacker News: https://news.ycombinator.com/
- Reddit: https://www.reddit.com/r/opensource/
- Dev.to: https://dev.to/
- 中文社区:
  - V2EX: https://v2ex.com/
  - 掘金: https://juejin.cn/
  - 思否: https://segmentfault.com/
```

## 📈 监控指标

- ⭐ Stars
- 👁️ Watches  
- 🍴 Forks
- 👥 Contributors
- 📊 Traffic
- 🔗 Network

---

**更多信息请参考：**
- [CONTRIBUTING.md](./CONTRIBUTING.md) - 详细贡献指南
- [OPENSOURCE_SETUP.md](./OPENSOURCE_SETUP.md) - 开源化发布指南
- [GITHUB_GUIDE.md](./.github/GITHUB_GUIDE.md) - GitHub 完整指南
