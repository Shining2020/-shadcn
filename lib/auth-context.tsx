"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signInWithGitHub: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    // 获取当前用户
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    // 监听认证状态变化
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const signInWithGitHub = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        console.error("GitHub 登录错误详情:", {
          message: error.message,
          status: error.status,
          error: error,
        });
        
        // 显示用户友好的错误信息
        if (error.message?.includes("not enabled") || error.message?.includes("未启用")) {
          alert("❌ GitHub 提供者未启用\n\n请按以下步骤检查：\n1. 打开 Supabase Dashboard\n2. 进入 Authentication > Providers > GitHub\n3. 确认开关已启用（绿色）\n4. 确认 Client ID 和 Client Secret 已填写\n5. 点击 Save 保存\n6. 等待 10-30 秒后重试");
        } else {
          alert(`登录失败: ${error.message || "未知错误"}\n\n请查看浏览器控制台获取更多信息。`);
        }
      } else if (data?.url) {
        // 如果成功，Supabase 会返回重定向 URL
        window.location.href = data.url;
      }
    } catch (err) {
      console.error("GitHub 登录异常:", err);
      alert(`登录异常: ${err instanceof Error ? err.message : "未知错误"}`);
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        console.error("Google 登录错误详情:", {
          message: error.message,
          status: error.status,
          error: error,
        });
        
        // 显示用户友好的错误信息
        if (error.message?.includes("not enabled") || error.message?.includes("未启用")) {
          alert("❌ Google 提供者未启用\n\n请按以下步骤检查：\n1. 打开 Supabase Dashboard\n2. 进入 Authentication > Providers > Google\n3. 确认开关已启用（绿色）\n4. 确认 Client ID 和 Client Secret 已填写\n5. 点击 Save 保存\n6. 等待 10-30 秒后重试");
        } else {
          alert(`登录失败: ${error.message || "未知错误"}\n\n请查看浏览器控制台获取更多信息。`);
        }
      } else if (data?.url) {
        // 如果成功，Supabase 会返回重定向 URL
        window.location.href = data.url;
      }
    } catch (err) {
      console.error("Google 登录异常:", err);
      alert(`登录异常: ${err instanceof Error ? err.message : "未知错误"}`);
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("登出错误:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGitHub, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

