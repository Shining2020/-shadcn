#!/bin/bash

# Creem API 测试脚本 (Shell 版本)
# 用于手动测试创建 checkout session，验证 API key 和产品 ID 是否正确
#
# 使用方法：
#   ./scripts/test-creem-api.sh [产品ID]
#
# 示例：
#   ./scripts/test-creem-api.sh prod_2Ej0IvZO6ondtDTXegL8sW

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 读取 .env.local 文件
ENV_FILE=".env.local"
if [ ! -f "$ENV_FILE" ]; then
    echo -e "${RED}❌ 错误: .env.local 文件不存在${NC}"
    exit 1
fi

# 从 .env.local 读取配置
CREEM_API_KEY=$(grep "^CREEM_API_KEY=" "$ENV_FILE" | cut -d '=' -f2 | tr -d '"' | tr -d "'")
CREEM_API_URL=$(grep "^CREEM_API_URL=" "$ENV_FILE" | cut -d '=' -f2 | tr -d '"' | tr -d "'")
CREEM_SUCCESS_URL=$(grep "^CREEM_SUCCESS_URL=" "$ENV_FILE" | cut -d '=' -f2 | tr -d '"' | tr -d "'")

# 设置默认值
if [ -z "$CREEM_API_URL" ]; then
    CREEM_API_URL="https://api.creem.io/v1"
fi

if [ -z "$CREEM_SUCCESS_URL" ]; then
    CREEM_SUCCESS_URL="http://localhost:3000/dashboard"
fi

# 获取产品 ID（从命令行参数或使用默认值）
PRODUCT_ID=${1:-"prod_2Ej0IvZO6ondtDTXegL8sW"}

# 验证 API key
if [ -z "$CREEM_API_KEY" ]; then
    echo -e "${RED}❌ 错误: CREEM_API_KEY 未设置${NC}"
    echo "请在 .env.local 文件中设置 CREEM_API_KEY"
    exit 1
fi

echo -e "${BLUE}🚀 开始测试 Creem API...${NC}\n"
echo -e "${YELLOW}📋 测试配置:${NC}"
echo "   API URL: $CREEM_API_URL"
echo "   产品 ID: $PRODUCT_ID"
echo "   成功 URL: $CREEM_SUCCESS_URL"
echo "   API Key: ${CREEM_API_KEY:0:10}..."
echo ""

# 构建请求体
REQUEST_BODY=$(cat <<EOF
{
  "product_id": "$PRODUCT_ID",
  "success_url": "$CREEM_SUCCESS_URL"
}
EOF
)

echo -e "${YELLOW}📤 发送请求...${NC}"
echo "   URL: $CREEM_API_URL/checkouts"
echo ""

# 发送请求
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$CREEM_API_URL/checkouts" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $CREEM_API_KEY" \
  -d "$REQUEST_BODY")

# 分离响应体和状态码
HTTP_BODY=$(echo "$RESPONSE" | sed '$d')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

echo -e "${YELLOW}📥 响应信息:${NC}"
echo "   状态码: $HTTP_CODE"
echo "   响应体:"
echo "$HTTP_BODY" | jq '.' 2>/dev/null || echo "$HTTP_BODY"
echo ""

# 检查响应
if [ "$HTTP_CODE" -eq 200 ] || [ "$HTTP_CODE" -eq 201 ]; then
    CHECKOUT_URL=$(echo "$HTTP_BODY" | grep -o '"checkout_url":"[^"]*' | cut -d'"' -f4)
    if [ -n "$CHECKOUT_URL" ]; then
        echo -e "${GREEN}✅ 成功创建 checkout session！${NC}"
        echo ""
        echo -e "${GREEN}🔗 Checkout URL:${NC} $CHECKOUT_URL"
        echo ""
        echo -e "${BLUE}💡 你可以复制上面的 URL 在浏览器中打开来测试支付流程${NC}"
    else
        echo -e "${RED}❌ 响应中没有 checkout_url${NC}"
        exit 1
    fi
else
    echo -e "${RED}❌ 请求失败！${NC}"
    
    if [ "$HTTP_CODE" -eq 403 ]; then
        echo -e "\n${RED}🔒 403 Forbidden 错误可能的原因:${NC}"
        echo "   1. API key 无效或格式不正确"
        echo "   2. 产品 ID 不属于当前 API key 对应的账户"
        echo "   3. 产品 ID 不存在或已被删除"
        echo "   4. API key 没有创建 checkout session 的权限"
        echo -e "\n${YELLOW}💡 建议:${NC}"
        echo "   - 检查 Creem 后台中的 API key 是否正确"
        echo "   - 确认产品 ID 是否属于你的账户"
        echo "   - 在 Creem 后台验证产品是否存在"
    elif [ "$HTTP_CODE" -eq 401 ]; then
        echo -e "\n${RED}🔐 401 Unauthorized 错误:${NC}"
        echo "   API key 无效或已过期"
    elif [ "$HTTP_CODE" -eq 404 ]; then
        echo -e "\n${RED}🔍 404 Not Found 错误:${NC}"
        echo "   产品 ID 不存在"
    fi
    
    exit 1
fi

