"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: "user" | "admin";
}

interface AuthResult {
  error?: string;
}

interface AuthContextValue {
  isConfigured: boolean;
  isLoading: boolean;
  user: User | null;
  profile: UserProfile | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string, displayName: string) => Promise<AuthResult & { needsEmailConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isConfigured } = getSupabaseConfig();
  const [isLoading, setIsLoading] = useState(isConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const loadProfile = useCallback(async (authUser: User | null) => {
    const supabase = createClient();
    if (!supabase || !authUser) {
      setProfile(null);
      return;
    }

    const { data } = await supabase
      .from("profiles")
      .select("id, email, display_name, role")
      .eq("id", authUser.id)
      .maybeSingle();

    if (data) {
      setProfile({
        id: data.id,
        email: data.email,
        displayName: data.display_name,
        role: data.role === "admin" ? "admin" : "user",
      });
    } else {
      setProfile({
        id: authUser.id,
        email: authUser.email ?? "",
        displayName:
          (authUser.user_metadata?.display_name as string | undefined) ??
          authUser.email?.split("@")[0] ??
          "Learner",
        role: "user",
      });
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      const currentUser = data.user ?? null;
      setUser(currentUser);
      loadProfile(currentUser).finally(() => {
        if (mounted) setIsLoading(false);
      });
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      loadProfile(nextUser);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const supabase = createClient();
    if (!supabase) return { error: "Supabase is not configured in environment variables." };

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      displayName: string
    ): Promise<AuthResult & { needsEmailConfirmation?: boolean }> => {
      const supabase = createClient();
      if (!supabase) return { error: "Supabase is not configured in environment variables." };

      const origin =
        (typeof window !== "undefined" ? window.location.origin : "") ||
        process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
        "";
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { display_name: displayName.trim() },
          emailRedirectTo: origin ? `${origin}/auth/callback?next=/dashboard` : undefined,
        },
      });
      if (error) return { error: error.message };
      const needsEmailConfirmation = Boolean(data.user && !data.session);
      return { needsEmailConfirmation };
    },
    []
  );

  const signOut = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    const supabase = createClient();
    if (!supabase) return { error: "Supabase is not configured in environment variables." };

    const origin =
      (typeof window !== "undefined" ? window.location.origin : "") ||
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      "";
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: origin ? `${origin}/auth/callback?next=/reset-password` : undefined,
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthResult> => {
    const supabase = createClient();
    if (!supabase) return { error: "Supabase is not configured in environment variables." };

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    return {};
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isConfigured,
        isLoading,
        user,
        profile,
        signIn,
        signUp,
        signOut,
        requestPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
