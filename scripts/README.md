# Creem API 测试脚本

这个目录包含用于测试 Creem API 的脚本。你可以使用这些脚本来手动测试创建 checkout session，验证 API key 和产品 ID 是否正确。

## 快速开始

### 方法 1: 使用 Shell 脚本（推荐，最简单）

```bash
# 确保脚本有执行权限
chmod +x scripts/test-creem-api.sh

# 运行测试（使用默认产品 ID）
./scripts/test-creem-api.sh

# 或指定产品 ID
./scripts/test-creem-api.sh prod_2Ej0IvZO6ondtDTXegL8sW
```

### 方法 2: 使用 Node.js 脚本

```bash
node scripts/test-creem-api.js [产品ID]
```

### 方法 3: 使用 curl 命令

```bash
# 从 .env.local 获取你的 API key，然后运行：
curl -X POST https://api.creem.io/v1/checkouts \
  -H "Content-Type: application/json" \
  -H "x-api-key: creem_your-api-key" \
  -d '{
    "product_id": "prod_2Ej0IvZO6ondtDTXegL8sW",
    "success_url": "http://localhost:3000/dashboard"
  }'
```

---

## test-creem-api.sh

Shell 脚本版本，推荐使用，无需安装额外依赖。

用于手动测试创建 Creem checkout session，验证 API key 和产品 ID 是否正确。

### 使用方法

1. **确保 `.env.local` 文件中有正确的配置**：
   ```env
   CREEM_API_KEY=creem_your-api-key
   CREEM_API_URL=https://api.creem.io/v1  # 可选
   CREEM_SUCCESS_URL=http://localhost:3000/dashboard  # 可选
   ```

2. **运行测试脚本**：
   ```bash
   # 使用默认产品 ID
   ./scripts/test-creem-api.sh
   
   # 或指定产品 ID
   ./scripts/test-creem-api.sh prod_2Ej0IvZO6ondtDTXegL8sW
   ```

### 输出说明

- ✅ **成功**: 会显示 checkout URL，你可以复制并在浏览器中打开测试
- ❌ **失败**: 会显示详细的错误信息和排查建议

### 常见错误

#### 403 Forbidden
- API key 无效或格式不正确
- 产品 ID 不属于当前 API key 对应的账户
- 产品 ID 不存在或已被删除
- API key 没有创建 checkout session 的权限

#### 401 Unauthorized
- API key 无效或已过期

#### 404 Not Found
- 产品 ID 不存在

## test-creem-api.js

Node.js 脚本版本，功能与 Shell 脚本相同。

### 使用方法

1. **确保 `.env.local` 文件中有正确的配置**（同上）

2. **运行测试脚本**：
   ```bash
   # 使用默认产品 ID
   node scripts/test-creem-api.js
   
   # 或指定产品 ID
   node scripts/test-creem-api.js prod_2Ej0IvZO6ondtDTXegL8sW
   ```

## 在 Creem 后台手动测试

除了使用脚本，你也可以：

1. **登录 Creem 仪表板**: https://creem.io/dashboard
2. **查看产品列表**: 确认产品 ID 是否正确
3. **使用 API 文档**: 在 Creem 后台可能有 API 测试工具
4. **使用 curl 命令**（最简单的方法）:
   
   首先，从 `.env.local` 文件中获取你的 API key，然后运行：
   
   ```bash
   # 替换 creem_your-api-key 为你的实际 API key
   curl -X POST https://api.creem.io/v1/checkouts \
     -H "Content-Type: application/json" \
     -H "x-api-key: creem_your-api-key" \
     -d '{
       "product_id": "prod_2Ej0IvZO6ondtDTXegL8sW",
       "success_url": "http://localhost:3000/dashboard"
     }'
   ```
   
   如果成功，会返回包含 `checkout_url` 的 JSON 响应。

