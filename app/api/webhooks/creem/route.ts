import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import type {
  CreemWebhookEvent,
  CreemWebhookPayload,
} from "@/types/creem";

/**
 * 验证 Creem Webhook 签名
 * 
 * Creem 使用 HMAC SHA256 算法对 webhook 请求进行签名
 * 签名放在请求头的 'x-creem-signature' 中
 */
function verifyWebhookSignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) {
    return false;
  }

  try {
    // 计算期望的签名
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(payload, "utf8")
      .digest("hex");

    // 使用时间安全比较来防止时序攻击
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch (error) {
    console.error("Webhook signature verification error:", error);
    return false;
  }
}

/**
 * 处理不同类型的 webhook 事件
 */
async function handleWebhookEvent(event: CreemWebhookEvent, data: any) {
  console.log(`Processing Creem webhook event: ${event}`, { data });

  switch (event) {
    case "payment.succeeded":
      // 支付成功 - 更新用户订阅状态
      await handlePaymentSucceeded(data);
      break;

    case "payment.failed":
      // 支付失败 - 记录失败原因
      await handlePaymentFailed(data);
      break;

    case "subscription.created":
      // 订阅创建 - 激活用户订阅
      await handleSubscriptionCreated(data);
      break;

    case "subscription.updated":
      // 订阅更新 - 更新订阅信息
      await handleSubscriptionUpdated(data);
      break;

    case "subscription.cancelled":
      // 订阅取消 - 取消用户订阅
      await handleSubscriptionCancelled(data);
      break;

    case "checkout.completed":
      // 结账完成 - 处理结账完成后的逻辑
      await handleCheckoutCompleted(data);
      break;

    default:
      console.warn(`Unhandled webhook event type: ${event}`);
  }
}

/**
 * 处理支付成功事件
 */
async function handlePaymentSucceeded(data: any) {
  const { payment_id, customer_id, product_id, amount, currency } = data;

  console.log("Payment succeeded:", {
    payment_id,
    customer_id,
    product_id,
    amount,
    currency,
  });

  // TODO: 在这里实现你的业务逻辑
  // 例如：
  // - 更新数据库中的订阅状态
  // - 发送确认邮件
  // - 激活用户权限
  // - 记录支付日志

  // 示例：更新 Supabase 数据库
  // const supabase = createClient();
  // await supabase
  //   .from("subscriptions")
  //   .update({ status: "active", payment_id })
  //   .eq("customer_id", customer_id);
}

/**
 * 处理支付失败事件
 */
async function handlePaymentFailed(data: any) {
  const { payment_id, customer_id, product_id, error_message } = data;

  console.log("Payment failed:", {
    payment_id,
    customer_id,
    product_id,
    error_message,
  });

  // TODO: 在这里实现你的业务逻辑
  // 例如：
  // - 记录失败原因
  // - 发送通知给用户
  // - 更新订阅状态为失败
}

/**
 * 处理订阅创建事件
 */
async function handleSubscriptionCreated(data: any) {
  const { subscription_id, customer_id, product_id } = data;

  console.log("Subscription created:", {
    subscription_id,
    customer_id,
    product_id,
  });

  // TODO: 在这里实现你的业务逻辑
  // 例如：
  // - 在数据库中创建订阅记录
  // - 激活用户功能权限
}

/**
 * 处理订阅更新事件
 */
async function handleSubscriptionUpdated(data: any) {
  const { subscription_id, customer_id, status } = data;

  console.log("Subscription updated:", {
    subscription_id,
    customer_id,
    status,
  });

  // TODO: 在这里实现你的业务逻辑
  // 例如：
  // - 更新订阅状态
  // - 同步订阅信息
}

/**
 * 处理订阅取消事件
 */
async function handleSubscriptionCancelled(data: any) {
  const { subscription_id, customer_id } = data;

  console.log("Subscription cancelled:", {
    subscription_id,
    customer_id,
  });

  // TODO: 在这里实现你的业务逻辑
  // 例如：
  // - 取消订阅
  // - 禁用用户功能权限
  // - 发送取消确认邮件
}

/**
 * 处理结账完成事件
 */
async function handleCheckoutCompleted(data: any) {
  const { checkout_id, customer_id, product_id } = data;

  console.log("Checkout completed:", {
    checkout_id,
    customer_id,
    product_id,
  });

  // TODO: 在这里实现你的业务逻辑
  // 例如：
  // - 创建订阅记录
  // - 激活用户账户
  // - 发送欢迎邮件
}

/**
 * POST /api/webhooks/creem
 * 
 * Creem Webhook 接收端点
 * 
 * 这个端点接收来自 Creem 的 webhook 事件，包括：
 * - payment.succeeded: 支付成功
 * - payment.failed: 支付失败
 * - subscription.created: 订阅创建
 * - subscription.updated: 订阅更新
 * - subscription.cancelled: 订阅取消
 * - checkout.completed: 结账完成
 * 
 * 安全说明：
 * - 所有 webhook 请求都会验证签名
 * - 使用 CREEM_WEBHOOK_SECRET 环境变量进行签名验证
 * - 未通过验证的请求会被拒绝
 */
export async function POST(request: NextRequest) {
  try {
    // 获取 webhook secret
    const webhookSecret = process.env.CREEM_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("CREEM_WEBHOOK_SECRET is not configured");
      return NextResponse.json(
        { error: "Webhook secret is not configured" },
        { status: 500 }
      );
    }

    // 获取原始请求体（用于签名验证）
    const rawBody = await request.text();

    // 获取签名头
    const signature = request.headers.get("x-creem-signature");

    // 验证签名
    if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
      console.error("Invalid webhook signature", {
        signature: signature?.substring(0, 20) + "...",
      });
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    // 解析 webhook 负载
    let payload: CreemWebhookPayload;
    try {
      payload = JSON.parse(rawBody);
    } catch (error) {
      console.error("Failed to parse webhook payload:", error);
      return NextResponse.json(
        { error: "Invalid payload format" },
        { status: 400 }
      );
    }

    // 验证必要字段
    if (!payload.event || !payload.data) {
      console.error("Invalid webhook payload structure:", payload);
      return NextResponse.json(
        { error: "Invalid payload structure" },
        { status: 400 }
      );
    }

    // 处理 webhook 事件
    await handleWebhookEvent(payload.event, payload.data);

    // 返回成功响应
    return NextResponse.json(
      { received: true, event: payload.event },
      { status: 200 }
    );
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/webhooks/creem
 * 
 * 用于测试 webhook 端点是否可访问
 */
export async function GET() {
  return NextResponse.json(
    {
      message: "Creem webhook endpoint is active",
      endpoint: "/api/webhooks/creem",
      method: "POST",
    },
    { status: 200 }
  );
}

