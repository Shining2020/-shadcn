"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getProductById } from "@/lib/pricing-data";
import { Button } from "@/components/ui/button";
import { IconCircleCheckFilled, IconLoader2 } from "@tabler/icons-react";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [isVerifying, setIsVerifying] = useState(false);

  // 从 URL 查询参数中获取支付信息
  // 根据 Creem 文档：https://docs.creem.io/checkout-flow
  // Return URL 包含以下参数：
  // checkout_id, order_id, customer_id, subscription_id, product_id, request_id, signature
  const checkoutId = searchParams.get("checkout_id");
  const orderId = searchParams.get("order_id");
  const customerId = searchParams.get("customer_id");
  const subscriptionId = searchParams.get("subscription_id");
  const productId = searchParams.get("product_id");
  const requestId = searchParams.get("request_id");
  const signature = searchParams.get("signature");
  const status = searchParams.get("status");

  const product = productId ? getProductById(productId) : null;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/");
    }
  }, [user, authLoading, router]);

  if (authLoading || isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <IconLoader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // 如果有支付信息，显示支付成功页面
  if (checkoutId && orderId) {
    return (
      <div className="min-h-screen bg-background py-16">
        <div className="mx-auto max-w-2xl px-6">
          <div className="rounded-lg border bg-card p-8 shadow-sm">
            <div className="flex items-center justify-center mb-6">
              <div className="rounded-full bg-primary/10 p-4">
                <IconCircleCheckFilled className="h-12 w-12 text-primary" />
              </div>
            </div>

            <h1 className="text-3xl font-semibold text-center mb-2">
              Payment Successful!
            </h1>
            <p className="text-muted-foreground text-center mb-8">
              Thank you for your purchase. Your subscription is now active.
            </p>

            {product && (
              <div className="rounded-lg border bg-muted/30 p-6 mb-6">
                <h2 className="text-xl font-semibold mb-2">{product.name}</h2>
                <p className="text-muted-foreground text-sm">
                  {product.description}
                </p>
              </div>
            )}

            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Order ID:</span>
                <span className="font-mono">{orderId}</span>
              </div>
              {subscriptionId && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subscription ID:</span>
                  <span className="font-mono">{subscriptionId}</span>
                </div>
              )}
              {customerId && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Customer ID:</span>
                  <span className="font-mono">{customerId}</span>
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <Button asChild className="flex-1">
                <Link href="/">Go to Home</Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link href="/pricing">View Plans</Link>
              </Button>
            </div>

            <div className="mt-6">
              <Warning>
                Note: In production, you should verify the signature to ensure
                the payment data is authentic. See{" "}
                <a
                  href="https://docs.creem.io/learn/checkout-session/return-url"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Creem documentation
                </a>{" "}
                for details.
              </Warning>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 如果没有支付信息，显示常规的 dashboard
  return (
    <div className="min-h-screen bg-background py-16">
      <div className="mx-auto max-w-6xl px-6">
        <h1 className="text-3xl font-semibold mb-8">Dashboard</h1>

        <div className="rounded-lg border bg-card p-8 shadow-sm">
          <p className="text-muted-foreground mb-6">
            Welcome to your dashboard. Your subscription information will appear
            here.
          </p>

          <Button asChild>
            <Link href="/pricing">View Pricing Plans</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <IconLoader2 className="h-8 w-8 animate-spin" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

// 简单的 Warning 组件
function Warning({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-3 text-yellow-700 dark:text-yellow-400">
      {children}
    </div>
  );
}

