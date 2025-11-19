#!/usr/bin/env node

/**
 * Creem API 测试脚本
 * 用于手动测试创建 checkout session，验证 API key 和产品 ID 是否正确
 * 
 * 使用方法：
 * 1. 确保 .env.local 文件中有正确的 CREEM_API_KEY
 * 2. 运行: node scripts/test-creem-api.js [产品ID]
 * 
 * 示例：
 * node scripts/test-creem-api.js prod_2Ej0IvZO6ondtDTXegL8sW
 */

const fs = require('fs');
const path = require('path');

// 读取 .env.local 文件
function loadEnvFile() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const [key, ...valueParts] = trimmedLine.split('=');
        if (key && valueParts.length > 0) {
          const value = valueParts.join('=').trim();
          // 移除引号
          const cleanValue = value.replace(/^["']|["']$/g, '');
          process.env[key.trim()] = cleanValue;
        }
      }
    });
  }
}

loadEnvFile();

const CREEM_API_KEY = process.env.CREEM_API_KEY;
const CREEM_API_URL = process.env.CREEM_API_URL || 'https://api.creem.io/v1';
const SUCCESS_URL = process.env.CREEM_SUCCESS_URL || 'http://localhost:3000/dashboard';

// 从命令行参数获取产品 ID，如果没有则使用默认值
const productId = process.argv[2] || 'prod_2Ej0IvZO6ondtDTXegL8sW';

async function testCreemCheckout() {
  console.log('🚀 开始测试 Creem API...\n');
  
  // 验证 API key
  if (!CREEM_API_KEY) {
    console.error('❌ 错误: CREEM_API_KEY 未设置');
    console.log('请在 .env.local 文件中设置 CREEM_API_KEY');
    process.exit(1);
  }

  console.log('📋 测试配置:');
  console.log(`   API URL: ${CREEM_API_URL}`);
  console.log(`   产品 ID: ${productId}`);
  console.log(`   成功 URL: ${SUCCESS_URL}`);
  console.log(`   API Key: ${CREEM_API_KEY.substring(0, 10)}...\n`);

  const requestBody = {
    product_id: productId,
    success_url: SUCCESS_URL,
  };

  console.log('📤 发送请求...');
  console.log(`   URL: ${CREEM_API_URL}/checkouts`);
  console.log(`   请求体:`, JSON.stringify(requestBody, null, 2));
  console.log('');

  try {
    const response = await fetch(`${CREEM_API_URL}/checkouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CREEM_API_KEY,
      },
      body: JSON.stringify(requestBody),
    });

    const responseText = await response.text();
    let responseData;
    
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = responseText;
    }

    console.log('📥 响应信息:');
    console.log(`   状态码: ${response.status} ${response.statusText}`);
    console.log(`   响应体:`, JSON.stringify(responseData, null, 2));
    console.log('');

    if (!response.ok) {
      console.error('❌ 请求失败！');
      
      if (response.status === 403) {
        console.error('\n🔒 403 Forbidden 错误可能的原因:');
        console.error('   1. API key 无效或格式不正确');
        console.error('   2. 产品 ID 不属于当前 API key 对应的账户');
        console.error('   3. 产品 ID 不存在或已被删除');
        console.error('   4. API key 没有创建 checkout session 的权限');
        console.error('\n💡 建议:');
        console.error('   - 检查 Creem 后台中的 API key 是否正确');
        console.error('   - 确认产品 ID 是否属于你的账户');
        console.error('   - 在 Creem 后台验证产品是否存在');
      } else if (response.status === 401) {
        console.error('\n🔐 401 Unauthorized 错误:');
        console.error('   API key 无效或已过期');
      } else if (response.status === 404) {
        console.error('\n🔍 404 Not Found 错误:');
        console.error('   产品 ID 不存在');
      }
      
      process.exit(1);
    }

    if (responseData.checkout_url) {
      console.log('✅ 成功创建 checkout session！');
      console.log(`\n🔗 Checkout URL: ${responseData.checkout_url}\n`);
      console.log('💡 你可以复制上面的 URL 在浏览器中打开来测试支付流程');
    } else {
      console.error('❌ 响应中没有 checkout_url');
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ 请求出错:', error.message);
    
    if (error.code === 'ENOTFOUND') {
      console.error('\n🌐 网络错误: 无法连接到 Creem API');
      console.error(`   请检查 API URL 是否正确: ${CREEM_API_URL}`);
    }
    
    process.exit(1);
  }
}

testCreemCheckout();

