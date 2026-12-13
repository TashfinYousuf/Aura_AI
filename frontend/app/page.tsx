"use client";

import dynamic from "next/dynamic";
import { FormEvent, useEffect, useState } from "react";
import { AuraSession, AuraUser, exchangeCodeForSession, getSession, onAuthStateChange, resetPasswordForEmail, signInWithOAuth, signInWithPassword, signOut, signUpWithPassword, updatePassword } from "./lib/supabase-auth";

const ChatApp = dynamic(() => import("./ChatApp"), { ssr: false });

export default function Page() {
  const [user, setUser] = useState<AuraUser | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    const initialize = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        const oauthError = params.get("error") || params.get("error_code");
        let session: AuraSession | null = null;

        // Exchange a fresh PKCE code once. If Supabase already established the
        // session and only a stale OAuth error query remains, preserve that
        // authenticated session and clean the callback URL.
        if (code) {
          try {
            await exchangeCodeForSession(code);
          } catch (exchangeError) {
            session = await getSession();
            if (!session) throw exchangeError;
          }
        }

        session = await getSession();
        if (oauthError && session) {
          const clean = new URL(window.location.href);
          ["error", "error_code", "error_description", "code", "state"].forEach((key) => clean.searchParams.delete(key));
          window.history.replaceState({}, "", clean.pathname + (clean.searchParams.toString() ? `?${clean.searchParams.toString()}` : ""));
        } else if (code && session) {
          const clean = new URL(window.location.href);
          ["code", "state"].forEach((key) => clean.searchParams.delete(key));
          window.history.replaceState({}, "", clean.pathname + (clean.searchParams.toString() ? `?${clean.searchParams.toString()}` : ""));
        } else if (oauthError && !session) {
          const description = params.get("error_description");
          if (alive) setError(description ? decodeURIComponent(description.replace(/\+/g, " ")) : "Google sign-in expired. Please try again.");
        }

        if (params.get("recovery") === "1") setIsRecoveryMode(true);
        if (alive) setUser(session?.user || null);
      } catch (err) {
        const existing = await getSession().catch(() => null);
        if (alive && existing) setUser(existing.user);
        else if (alive) setError(err instanceof Error ? err.message : "Authentication callback failed.");
      } finally { if (alive) setLoadingAuth(false); }
    };
    initialize();
    const unsubscribe = onAuthStateChange((session: AuraSession | null) => { if (alive) setUser(session?.user || null); });
    return () => { alive = false; unsubscribe(); };
  }, []);

  const handleAuth = async (event: FormEvent) => {
    event.preventDefault(); setError(""); setNotice(""); setBusy(true);
    try {
      if (isLoginMode) {
        const result = await signInWithPassword(email.trim(), password);
        setUser(result.user);
      } else {
        const result = await signUpWithPassword(email.trim(), password);
        if (result.session) setUser(result.user);
        else setNotice("Account created. Check your email to confirm your address, then sign in.");
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Authentication failed."); }
    finally { setBusy(false); }
  };

  const handleOAuth = async (provider: "google" | "facebook") => {
    setError(""); setBusy(true);
    try { await signInWithOAuth(provider); }
    catch (err) { setError(err instanceof Error ? err.message : "Social sign-in failed."); setBusy(false); }
  };

  const handleReset = async () => {
    if (!email.trim()) { setError("Enter your email address first."); return; }
    setError(""); setNotice(""); setBusy(true);
    try { await resetPasswordForEmail(email.trim()); setNotice("Password reset link sent. Check your inbox."); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not send reset email."); }
    finally { setBusy(false); }
  };

  const handlePasswordUpdate = async (event: FormEvent) => {
    event.preventDefault(); setError(""); setNotice(""); setBusy(true);
    try {
      await updatePassword(newPassword); await signOut();
      setIsRecoveryMode(false); setIsLoginMode(true); setPassword(""); setNewPassword(""); setUser(null);
      setNotice("Password updated. Sign in with your new password."); window.history.replaceState({}, "", "/");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update password."); }
    finally { setBusy(false); }
  };

  if (loadingAuth) return <div className="flex flex-col items-center justify-center h-screen bg-gray-950 text-white gap-3"><div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" /><div className="text-indigo-400 font-mono text-sm tracking-wide animate-pulse">Initializing Aura OS...</div></div>;
  if (user && !isRecoveryMode) return <ChatApp currentUser={user} />;

  return <div className="flex min-h-screen items-center justify-center bg-[#090a0f] p-4"><div className="w-full max-w-md bg-gray-900/80 border border-gray-800 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
    <div className="text-center mb-8"><h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-indigo-400 via-purple-400 to-pink-400">Aura OS</h1><p className="text-gray-400 text-xs mt-2">Next-Gen Intelligent Companion</p></div>
    {error && <div role="alert" className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs">{error}</div>}
    {notice && <div role="status" className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-xs">{notice}</div>}
    {isRecoveryMode ? <form onSubmit={handlePasswordUpdate} className="space-y-4"><label className="block text-xs font-medium text-gray-300">New password</label><input type="password" minLength={8} autoComplete="new-password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm" placeholder="At least 8 characters" /><button disabled={busy} className="w-full py-3 bg-indigo-600 disabled:opacity-50 text-white rounded-xl">{busy ? "Updating..." : "Update Password"}</button></form> : <>
      <form onSubmit={handleAuth} className="space-y-4"><div><label className="block text-xs font-medium text-gray-300 mb-1">Email</label><input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm" placeholder="you@example.com" /></div><div><label className="block text-xs font-medium text-gray-300 mb-1">Password</label><input type="password" minLength={8} autoComplete={isLoginMode ? "current-password" : "new-password"} value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-white text-sm" placeholder="At least 8 characters" /></div>
      {isLoginMode && <div className="flex justify-end"><button type="button" onClick={handleReset} disabled={busy} className="text-xs text-indigo-400">Forgot password?</button></div>}<button type="submit" disabled={busy} className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-medium text-sm">{busy ? "Processing..." : isLoginMode ? "Sign In" : "Create Account"}</button></form>
      <div className="relative my-6"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-800" /></div><div className="relative flex justify-center text-xs text-gray-500 uppercase"><span className="bg-gray-900 px-2">Or continue with</span></div></div>
      <div className="grid grid-cols-2 gap-3"><button type="button" disabled={busy} onClick={() => handleOAuth("google")} className="py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm disabled:opacity-50">Google</button><button type="button" disabled={busy} onClick={() => handleOAuth("facebook")} className="py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm disabled:opacity-50">Facebook</button></div>
      <div className="text-center mt-6"><button onClick={() => { setIsLoginMode(!isLoginMode); setError(""); setNotice(""); }} className="text-xs text-gray-400 hover:text-white">{isLoginMode ? "Need an account? Sign Up" : "Have an account? Sign In"}</button></div>
    </>}
  </div></div>;
}
