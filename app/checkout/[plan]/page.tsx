"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { getProductById } from "@/lib/pricing-data";
import { formatMoney, billingPeriodDisplay } from "@/lib/formatter";
import { Button } from "@/components/ui/button";
import { IconCircleCheckFilled, IconLoader2 } from "@tabler/icons-react";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";

export default function CheckoutPage() {
  const params = useParams();
  const { user, loading: authLoading, signInWithGitHub, signInWithGoogle } = useAuth();
  const planId = params.plan as string;
  const product = getProductById(planId);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <IconLoader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-4">Product not found</h1>
          <Link href="/pricing" className="text-primary hover:underline">
            Back to Pricing
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckout = async () => {
    // 检查用户是否已登录
    if (!user) {
      setError("请先登录以继续支付");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create checkout session");
      }

      // 重定向到 Creem 支付页面
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-16">
      <div className="mx-auto max-w-2xl px-6">
        <div className="mb-8">
          <Link
            href="/pricing"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back to Pricing
          </Link>
        </div>

        <div className="rounded-lg border bg-card p-8 shadow-sm">
          <h1 className="text-3xl font-semibold mb-2">Checkout</h1>
          <p className="text-muted-foreground mb-8">
            Review your order and complete your purchase
          </p>

          <div className="space-y-6">
            {/* 产品信息 */}
            <div className="rounded-lg border bg-muted/30 p-6">
              <h2 className="text-xl font-semibold mb-4">{product.name}</h2>
              <p className="text-muted-foreground mb-4">{product.description}</p>

              <div className="mb-6">
                <div className="text-3xl font-bold mb-2">
                  {formatMoney(product.price, product.currency)} /{" "}
                  {billingPeriodDisplay(product.billing_period)}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-sm">Features included:</h3>
                <ul className="space-y-2">
                  {product.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <IconCircleCheckFilled className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 未登录提示 */}
            {!user && (
              <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-4">
                <p className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-3">
                  需要登录以继续支付
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={signInWithGitHub}
                    variant="default"
                    className="flex-1"
                    size="sm"
                  >
                    <svg className="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                    </svg>
                    使用 GitHub 登录
                  </Button>
                  <Button
                    onClick={signInWithGoogle}
                    variant="outline"
                    className="flex-1"
                    size="sm"
                  >
                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    使用 Google 登录
                  </Button>
                </div>
              </div>
            )}

            {/* 错误信息 */}
            {error && (
              <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
                {error}
              </div>
            )}

            {/* 支付按钮 */}
            <Button
              onClick={handleCheckout}
              disabled={isProcessing || !user}
              className="w-full"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <IconLoader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : !user ? (
                "请先登录"
              ) : (
                `Subscribe to ${product.name} - ${formatMoney(product.price, product.currency)}/${billingPeriodDisplay(product.billing_period)}`
              )}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              By clicking the button above, you will be redirected to our secure
              payment processor to complete your purchase.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

