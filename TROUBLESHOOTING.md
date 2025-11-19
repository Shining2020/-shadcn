# GitHub OAuth 故障排查指南

## 错误："不支持的提供者:提供者未启用"

如果遇到这个错误，请按以下步骤排查：

### 1. 确认 Supabase 配置已保存

1. 在 Supabase Dashboard 中：
   - 进入 **Authentication** > **Providers** > **GitHub**
   - 确认 **GitHub enabled** 开关是**绿色**（已启用）
   - 确认 **Client ID** 和 **Client Secret** 都已填写
   - **重要**：点击 **Save** 按钮保存配置
   - 等待 5-10 秒让配置生效

2. 验证配置：
   - 关闭并重新打开 GitHub 提供者配置页面
   - 确认所有信息都已保存

### 2. 检查环境变量

确保 `.env.local` 文件存在且包含正确的值：

```env
NEXT_PUBLIC_SUPABASE_URL=https://rmgckqlpeuqcrhmvlfpy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的_anon_key
```

**注意**：
- URL 不要以 `/` 结尾
- 确保没有多余的空格
- 重启开发服务器：`npm run dev`

### 3. 验证 GitHub OAuth App 配置

在 [GitHub Developer Settings](https://github.com/settings/developers) 中：

1. 进入你的 OAuth App
2. 确认 **Authorization callback URL** 是：
   ```
   https://rmgckqlpeuqcrhmvlfpy.supabase.co/auth/v1/callback
   ```
3. 确认 **Homepage URL** 是：
   ```
   http://localhost:3000
   ```

### 4. 检查 Supabase 项目 URL 是否匹配

1. 在 Supabase Dashboard 中：
   - 进入 **Settings** > **API**
   - 复制 **Project URL**
   - 确认这个 URL 与你的环境变量中的 `NEXT_PUBLIC_SUPABASE_URL` 一致
   - 确认这个 URL 与 GitHub OAuth App 的 **Authorization callback URL** 中的域名一致

### 5. 清除缓存并重启

```bash
# 停止开发服务器 (Ctrl+C)
# 清除 Next.js 缓存
rm -rf .next

# 重新启动
npm run dev
```

### 6. 检查浏览器控制台

打开浏览器开发者工具（F12），查看：
- **Console** 标签：是否有错误信息
- **Network** 标签：查看 OAuth 请求的响应

### 7. 测试 Supabase 连接

在浏览器控制台中运行：

```javascript
// 检查环境变量是否正确加载
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
```

### 8. 常见问题

**问题 1：配置已保存但仍有错误**
- 等待 30-60 秒后重试（Supabase 配置可能需要时间同步）

**问题 2：Client Secret 错误**
- 如果重新生成了 Client Secret，需要在 Supabase 中更新

**问题 3：回调 URL 不匹配**
- GitHub OAuth App 的回调 URL 必须**完全匹配** Supabase 提供的 Redirect URL
- 不能使用 `http://localhost:3000/auth/callback`，必须使用 Supabase 的 URL

**问题 4：使用了错误的项目**
- 确认 Supabase 项目 ID 与 GitHub OAuth App 的回调 URL 中的项目 ID 一致

### 9. 验证步骤

完成以上步骤后：

1. 在 Supabase Dashboard 中，进入 **Authentication** > **Providers** > **GitHub**
2. 点击 **"Test connection"** 或类似按钮（如果有）
3. 或者直接在你的应用中点击登录按钮测试

### 10. 如果仍然失败

1. 在 Supabase Dashboard 中：
   - 关闭 GitHub 提供者
   - 等待 5 秒
   - 重新启用并填写所有信息
   - 保存

2. 检查 Supabase 项目状态：
   - 确认项目没有暂停
   - 确认项目在正确的区域（Region）

3. 联系支持：
   - Supabase 社区：https://github.com/supabase/supabase/discussions
   - 或查看 Supabase 文档：https://supabase.com/docs/guides/auth




