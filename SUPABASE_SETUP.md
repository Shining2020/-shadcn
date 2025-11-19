# Supabase + GitHub/Google 登录配置指南

## 1. 创建 Supabase 项目

1. 访问 [Supabase](https://supabase.com) 并登录
2. 创建一个新项目
3. 等待项目初始化完成

## 2. 获取 API 密钥

1. 在 Supabase 项目中，进入 **Settings** > **API**
2. 复制以下值：
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon public** key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

## 3. 配置 OAuth 提供者

### 3.1 配置 GitHub OAuth

### 重要提示：必须创建 OAuth App，不是 GitHub App！

1. **在 Supabase 中获取回调 URL**：
   - 在 Supabase 项目中，进入 **Authentication** > **Providers**
   - 找到 **GitHub** 并点击启用
   - 在配置页面中，你会看到 **Redirect URL**，格式类似：`https://your-project-id.supabase.co/auth/v1/callback`
   - **复制这个 URL**，稍后会用到

2. **创建 GitHub OAuth App**：
   - 访问 [GitHub Developer Settings](https://github.com/settings/developers)
   - **重要**：点击左侧菜单中的 **"OAuth Apps"**（不是 "GitHub Apps"）
   - 点击右上角的 **"New OAuth App"** 按钮
   - 填写以下信息：
     - **Application name**: 你的应用名称（例如：My App）
     - **Homepage URL**: `http://localhost:3000`（开发环境）或你的生产域名
     - **Authorization callback URL**: 
       - **粘贴你在步骤 1 中从 Supabase 复制的 Redirect URL**
       - 格式通常是：`https://your-project-id.supabase.co/auth/v1/callback`
   - 点击 **"Register application"**
   - 注册成功后，你会看到 **Client ID** 和 **Client Secret**
   - **立即复制这两个值**（Client Secret 只显示一次，如果忘记需要重新生成）

3. **在 Supabase 中配置**：
   - 回到 Supabase 的 GitHub 提供者配置页面
   - 将刚才复制的 **Client ID** 粘贴到 **Client ID (for OAuth)** 字段
   - 将 **Client Secret** 粘贴到 **Client Secret (for OAuth)** 字段
   - 点击 **Save** 保存配置

### 常见错误
- ❌ 错误：创建了 GitHub App 而不是 OAuth App
- ✅ 正确：在 GitHub Developer Settings 中选择 **OAuth Apps**，然后创建新应用

### 3.2 配置 Google OAuth

1. **在 Supabase 中获取回调 URL**：
   - 在 Supabase 项目中，进入 **Authentication** > **Providers**
   - 找到 **Google** 并点击启用
   - 在配置页面中，你会看到 **Redirect URL**，格式类似：`https://your-project-id.supabase.co/auth/v1/callback`
   - **复制这个 URL**，稍后会用到

2. **创建 Google OAuth 2.0 客户端**：
   - 访问 [Google Cloud Console](https://console.cloud.google.com/)
   - 创建新项目或选择现有项目
   - 进入 **API 和服务** > **凭据**
   - 点击 **创建凭据** > **OAuth 客户端 ID**
   - 如果首次使用，需要先配置 **OAuth 同意屏幕**：
     - 选择用户类型（通常是"外部"）
     - 填写应用名称、用户支持电子邮件等必填信息
     - 保存并继续
   - 在创建 OAuth 客户端 ID 时：
     - **应用类型**：选择 **Web 应用**
     - **名称**：你的应用名称
     - **已授权的 JavaScript 来源**：
       - `http://localhost:3000`（开发环境）
       - 你的生产域名（生产环境）
     - **已授权的重定向 URI**：
       - **粘贴你在步骤 1 中从 Supabase 复制的 Redirect URL**
       - 格式通常是：`https://your-project-id.supabase.co/auth/v1/callback`
   - 点击 **创建**
   - 创建成功后，你会看到 **客户端 ID** 和 **客户端密钥**
   - **立即复制这两个值**（客户端密钥只显示一次，如果忘记需要重新生成）

3. **在 Supabase 中配置**：
   - 回到 Supabase 的 Google 提供者配置页面
   - 将刚才复制的 **Client ID** 粘贴到 **Client ID (for OAuth)** 字段
   - 将 **Client Secret** 粘贴到 **Client Secret (for OAuth)** 字段
   - 点击 **Save** 保存配置

### 重要提示
- 确保在 Supabase Dashboard 中**保存**了配置（点击 Save 按钮）
- 配置保存后可能需要等待 10-30 秒才能生效
- 如果遇到"提供者未启用"错误，请检查配置是否已保存

## 4. 配置环境变量

在项目根目录创建 `.env.local` 文件：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

将 `your_supabase_project_url` 和 `your_supabase_anon_key` 替换为你在步骤 2 中获取的值。

## 5. 运行项目

```bash
npm run dev
```

现在你可以访问 `http://localhost:3000` 并使用 GitHub 或 Google 登录功能了！

## 文件结构

已创建的文件：
- `lib/supabase/client.ts` - 客户端 Supabase 实例
- `lib/supabase/server.ts` - 服务端 Supabase 实例
- `lib/auth-context.tsx` - 认证上下文和 Provider
- `components/auth-button.tsx` - 登录/登出按钮组件
- `app/auth/callback/route.ts` - OAuth 回调处理路由

## 使用认证

在任何客户端组件中使用 `useAuth` hook：

```tsx
import { useAuth } from "@/lib/auth-context";

export function MyComponent() {
  const { user, loading, signInWithGitHub, signInWithGoogle, signOut } = useAuth();
  
  // 使用认证状态
  // signInWithGitHub() - GitHub 登录
  // signInWithGoogle() - Google 登录
  // signOut() - 登出
}
```

