# 安全政策

## 报告安全漏洞

**请不要通过公开 issue 报告安全漏洞。** 

如果你发现了安全问题，请通过以下方式私密报告：

### 报告方式

1. **发送电子邮件** - 发送到 [security@tinypic.dev](mailto:security@tinypic.dev)
2. **使用 GitHub Security Advisory** - 点击 [这里](https://github.com/dizzychen/tinypic/security/advisories)

请包含以下信息：

- 漏洞的详细描述
- 受影响的版本
- 漏洞的潜在影响
- 可能的修复方案（如果有）
- 你的联系方式

## 受支持的版本

| 版本 | 支持状态 |
|------|--------|
| 1.0.x | ✅ 支持 |
| < 1.0 | ❌ 不支持 |

## 安全最佳实践

使用 TinyPic 时，请遵循以下安全建议：

### 文件上传安全

- 仅从可信来源上传文件
- 定期检查上传的文件
- 使用最新版本的浏览器

### 数据保护

- TinyPic 不会上传你的图片到任何第三方服务
- 所有处理都在本地进行
- 建议定期清理 `uploads` 和 `compressed` 目录

### 部署安全

如果你在自己的服务器上部署 TinyPic：

1. **定期更新依赖** - `npm update`
2. **使用 HTTPS** - 在生产环境中启用 SSL/TLS
3. **配置防火墙** - 只允许必要的端口
4. **限制上传大小** - 根据服务器资源配置
5. **启用日志** - 监控异常活动
6. **定期备份** - 备份配置和数据

### 环境变量

将敏感信息存储在 `.env` 文件中，不要提交到版本控制：

```env
# .env.local
PORT=3004
NODE_ENV=production
API_SECRET=your-secret-key
```

### 依赖安全

定期检查依赖的安全问题：

```bash
# 检查已知的安全漏洞
npm audit

# 自动修复
npm audit fix
```

## 已知问题

暂无已知的安全问题。

## 更新日志

我们会在此更新所有已修复的安全问题：

- **2024-01-10** - 初始版本发布，完成安全审计

## 联系方式

对于任何安全相关的问题，请联系：

- 邮箱: [security@tinypic.dev](mailto:security@tinypic.dev)
- GitHub Issues: [仅用于公开问题](https://github.com/dizzychen/tinypic/issues)

感谢你帮助我们保护 TinyPic 的安全！🛡️
