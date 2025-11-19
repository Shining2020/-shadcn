"use client";

import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthButton } from "@/components/auth-button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background font-sans text-foreground transition-colors">
      <main className="flex min-h-screen w-full max-w-3xl flex-col gap-10 rounded-3xl border border-border bg-card px-8 py-16 text-card-foreground shadow-lg transition-colors sm:px-16">
        <div className="flex w-full flex-col gap-6">
          <div className="flex w-full flex-wrap items-center justify-between gap-4">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home 主页</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/components">Components</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="flex items-center gap-2">
              <AuthButton />
              <ThemeToggle />
            </div>
          </div>
          <Image
            className="h-auto w-28 dark:invert"
            src="/next.svg"
            alt="Next.js logo"
            width={112}
            height={24}
            priority
          />
        </div>
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight">
            To get started, edit the `app/page.tsx` file.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            Looking for a starting point or more instructions? Head over to{" "}
            <a
              href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-primary underline-offset-4 transition-colors hover:underline"
            >
              Templates
            </a>{" "}
            or the{" "}
            <a
              href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-primary underline-offset-4 transition-colors hover:underline"
            >
              Learning
            </a>{" "}
            center.
          </p>
        </div>
        <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-muted-foreground">
                Pricing 支付栏目
              </p>
              <h2 className="text-2xl font-semibold">了解我们的套餐</h2>
              <p className="text-muted-foreground">
                浏览定价表，选择适合的套餐并前往支付页面完成订阅。
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:w-64">
              <Link
                href="/pricing"
                className="flex h-12 w-full items-center justify-center rounded-full bg-primary px-5 text-primary-foreground transition-colors hover:opacity-90"
              >
                查看 Pricing 页面
              </Link>
              <p className="text-center text-xs text-muted-foreground">
                进入后可查看全部套餐与支付链接
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-primary-foreground transition-colors hover:opacity-90 md:w-[158px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={16}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-border px-5 transition-colors hover:bg-accent hover:text-accent-foreground md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
    </div>
  );
}
