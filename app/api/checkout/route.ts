import { NextRequest, NextResponse } from "next/server";
import { getProductById } from "@/lib/pricing-data";

export async function POST(request: NextRequest) {
  try {
    const { planId } = await request.json();

    if (!planId) {
      return NextResponse.json(
        { error: "Plan ID is required" },
        { status: 400 }
      );
    }

    const product = getProductById(planId);
    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // 获取环境变量
    const creemApiKey = process.env.CREEM_API_KEY;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const successUrl = process.env.CREEM_SUCCESS_URL || `${siteUrl}/dashboard`;

    if (!creemApiKey) {
      return NextResponse.json(
        { error: "Creem API key is not configured" },
        { status: 500 }
      );
    }

    // 根据 Creem 官方文档：https://docs.creem.io/api-reference/introduction
    // Base URL: https://api.creem.io
    // 可以通过 CREEM_API_URL 环境变量覆盖完整的 API base URL（包含 /v1）
    // 例如：CREEM_API_URL=https://api.creem.io/v1
    let creemApiUrl = process.env.CREEM_API_URL;
    
    if (!creemApiUrl) {
      // 使用默认的官方 API base URL
      creemApiUrl = "https://api.creem.io/v1";
    } else if (!creemApiUrl.includes("/v1")) {
      // 如果环境变量只设置了 base URL，添加 /v1 路径
      creemApiUrl = `${creemApiUrl}/v1`;
    }

    // 根据 Creem 官方文档创建 checkout session
    // 文档：https://docs.creem.io/api-reference/introduction
    // API 端点：POST /v1/checkouts
    // 请求头：x-api-key (认证)
    // 请求体：{ product_id, success_url?, request_id? }
    
    const requestBody = {
      product_id: product.creem_product_id,
      success_url: successUrl,
      // 可选：使用 request_id 来跟踪支付
      request_id: planId,
    };

    // 调试信息（不输出完整的 API key，只显示前几个字符）
    console.log("Creem API Request:", {
      url: `${creemApiUrl}/checkouts`,
      product_id: product.creem_product_id,
      plan_id: planId,
      api_key_prefix: creemApiKey?.substring(0, 10) + "...",
    });

    const response = await fetch(`${creemApiUrl}/checkouts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": creemApiKey,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorDetails;
      try {
        errorDetails = JSON.parse(errorText);
      } catch {
        errorDetails = errorText;
      }
      
      console.error("Creem API error:", {
        status: response.status,
        statusText: response.statusText,
        error: errorDetails,
        product_id: product.creem_product_id,
      });

      // 针对 403 错误提供更详细的错误信息
      if (response.status === 403) {
        return NextResponse.json(
          { 
            error: "Forbidden - API key or product ID may be invalid",
            details: errorDetails,
            suggestions: [
              "检查 CREEM_API_KEY 是否正确配置",
              "确认产品 ID 是否属于当前 API key 对应的账户",
              "验证产品 ID 是否存在且有效",
            ],
          },
          { status: 403 }
        );
      }

      return NextResponse.json(
        { error: "Failed to create checkout session", details: errorDetails },
        { status: response.status }
      );
    }

    const data = await response.json();

    // 根据文档，响应包含 checkout_url
    if (!data.checkout_url) {
      console.error("No checkout_url in response:", data);
      return NextResponse.json(
        { error: "Invalid response from Creem API" },
        { status: 500 }
      );
    }

    // 返回支付 URL
    return NextResponse.json({
      checkout_url: data.checkout_url,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

