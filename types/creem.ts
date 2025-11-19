export type BillingPeriod = "monthly" | "yearly" | "lifetime";

export interface ApiPricingProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billing_period: BillingPeriod;
  featured?: boolean;
  features: string[];
  payment_link: string;
  creem_product_id?: string; // Creem API 产品 ID
}

export interface ApiPricingTableDto {
  products: ApiPricingProduct[];
}

/**
 * Creem Webhook 事件类型
 */
export type CreemWebhookEvent =
  | "payment.succeeded"
  | "payment.failed"
  | "subscription.created"
  | "subscription.updated"
  | "subscription.cancelled"
  | "checkout.completed";

/**
 * Creem Webhook 负载结构
 */
export interface CreemWebhookPayload {
  event: CreemWebhookEvent;
  data: {
    checkout_id?: string;
    payment_id?: string;
    subscription_id?: string;
    customer_id?: string;
    product_id?: string;
    amount?: number;
    currency?: string;
    status?: string;
    error_message?: string;
    [key: string]: any;
  };
  timestamp: number;
  trace_id?: string;
}

