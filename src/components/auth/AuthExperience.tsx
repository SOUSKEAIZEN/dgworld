"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { BrandMark } from "@/components/ui/BrandMark";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

interface AuthExperienceProps {
  initialMode: "login" | "signup";
}

export function AuthExperience({ initialMode }: AuthExperienceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Form states (passwords are never persisted or transmitted in demo mode)
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const pendingSignupNotice = useAuthStore((s) => s.pendingSignupNotice);
  const loginDemo = useAuthStore((s) => s.loginDemo);
  const signupDemo = useAuthStore((s) => s.signupDemo);

  const rawReturnTo = searchParams.get("returnTo");
  const safeReturnTo =
    rawReturnTo && rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//")
      ? rawReturnTo
      : "/";

  const switchMode = (nextMode: "login" | "signup") => {
    setErrorMsg(null);
    setMode(nextMode);
    const qs = rawReturnTo
      ? `?returnTo=${encodeURIComponent(safeReturnTo)}`
      : "";
    router.replace(`/${nextMode}${qs}`, { scroll: false });
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await loginDemo({
        email: email.trim() || "demo@dgworld.example",
        name: fullName.trim() || "Demo Customer",
      });
      router.push(safeReturnTo);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password && confirmPassword && password !== confirmPassword) {
      setErrorMsg("Demo passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await signupDemo({
        name: fullName.trim() || "Demo Customer",
        email: email.trim() || "demo@dgworld.example",
      });
      setPassword("");
      setConfirmPassword("");
      setMode("login");
      const qs = rawReturnTo
        ? `?returnTo=${encodeURIComponent(safeReturnTo)}`
        : "";
      router.push(`/login${qs}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dg-container py-6 sm:py-12">
      <div className="glass-surface-strong mx-auto max-w-[1060px] overflow-hidden rounded-[34px]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT PANEL: Rich Emerald Editorial Showcase */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0D2C1F] via-[#143D2C] to-[#227351] p-6 sm:p-10 text-[#FFF9EB] lg:col-span-5">
            {/* Subtle Glass Orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-14 -right-14 h-48 w-48 rounded-full bg-[#97CFB8]/16 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-[#97CFB8]/12 blur-2xl"
            />

            <div className="relative z-10 space-y-5">
              <BrandMark variant="light" size="md" />

              <div className="pt-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#97CFB8]">
                  Demo Storefront Session
                </span>
                <h1 className="mt-2 font-serif text-[34px] sm:text-[42px] font-medium leading-[1.08] tracking-[-0.035em]">
                  Welcome to
                  <br />
                  <em className="italic font-normal text-[#97CFB8]">
                    your digital world.
                  </em>
                </h1>
                <p className="mt-3 hidden sm:block max-w-[340px] text-[14.5px] leading-[1.6] text-[#FFF9EB]/80">
                  Access your saved wishlist, preserve your shopping basket
                  across refreshes, and test the demo checkout preview.
                </p>
              </div>
            </div>

            {/* Layered Glass Product Preview on Desktop */}
            <div className="relative z-10 mt-8 hidden lg:flex items-center gap-3">
              <div className="glass-dark relative h-28 w-28 rounded-[18px] p-2">
                <SmartProductImage
                  src="/images/featured/windows-11-pro.webp"
                  alt="Windows 11 Pro"
                  productName="Windows 11 Pro"
                  family="Windows"
                  sizes="112px"
                />
              </div>
              <div className="glass-dark relative h-28 w-28 rounded-[18px] p-2">
                <SmartProductImage
                  src="/images/featured/office-home-business-2024.webp"
                  alt="Office Home & Business 2024"
                  productName="Office 2024"
                  family="Office"
                  sizes="112px"
                />
              </div>
              <div className="text-[12.5px] text-[#97CFB8]/90">
                <p className="font-semibold text-[#FFF9EB]">Local Demo Mode</p>
                <p className="mt-0.5 text-[12px] text-[#FFF9EB]/75">
                  Basket &amp; wishlist stay preserved
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Warm Cream Glass Form */}
          <div className="flex flex-col justify-between bg-[#FFFCF5]/80 p-6 sm:p-10 lg:col-span-7">
            <div>
              {/* Mode Toggle Pills */}
              <div className="inline-flex rounded-full bg-[#F7F0DF] p-1 border border-[#102B21]/10">
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className={`min-h-[38px] rounded-full px-5 text-[13.5px] font-semibold transition-all cursor-pointer ${
                    mode === "login"
                      ? "bg-[#0D2C1F] text-[#FFF9EB] shadow-xs"
                      : "text-[#465D50] hover:text-[#0D2C1F]"
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={`min-h-[38px] rounded-full px-5 text-[13.5px] font-semibold transition-all cursor-pointer ${
                    mode === "signup"
                      ? "bg-[#0D2C1F] text-[#FFF9EB] shadow-xs"
                      : "text-[#465D50] hover:text-[#0D2C1F]"
                  }`}
                >
                  Create account
                </button>
              </div>

              {/* Explicit Demo Safety Banner */}
              <div className="mt-4 flex items-start gap-2.5 rounded-[16px] bg-[#DDE9DF]/65 border border-[#227351]/20 px-4 py-3 text-[13px] text-[#0D2C1F]">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#227351]"
                  aria-hidden="true"
                />
                <span>
                  <strong>Demo authentication active:</strong> Do not enter real
                  passwords or sensitive personal credentials. Clicking Sign in
                  launches a local demo session even with empty fields.
                </span>
              </div>

              {pendingSignupNotice && mode === "login" && (
                <div
                  role="status"
                  className="mt-3 flex items-start gap-2.5 rounded-[16px] bg-[#0D2C1F] px-4 py-3 text-[13px] text-[#FFF9EB]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#97CFB8]"
                    aria-hidden="true"
                  />
                  <span>{pendingSignupNotice}</span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-3 rounded-[14px] bg-[#F7F0DF] border border-[#227351]/30 px-4 py-2.5 text-[13.5px] font-semibold text-[#0D2C1F]"
                >
                  {errorMsg}
                </div>
              )}

              {/* Animated Panel Switch */}
              <div className="mt-6">
                <AnimatePresence mode="wait">
                  {mode === "login" ? (
                    <motion.form
                      key="login-panel"
                      onSubmit={handleLoginSubmit}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, x: -14, scale: 0.99 }
                      }
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: 14, scale: 0.99 }
                      }
                      transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                      className="space-y-4"
                    >
                      <div>
                        <h2 className="font-serif text-[28px] text-[#0D2C1F]">
                          Sign in to demo account
                        </h2>
                        <p className="mt-1 text-[14px] text-[#465D50]">
                          Continue directly with one click or supply a demo email.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="login-email"
                          className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#465D50] mb-1.5"
                        >
                          Email address (optional in demo)
                        </label>
                        <div
                          className={`relative flex items-center rounded-[14px] border bg-[#FFFFFF] transition-all ${
                            focusedField === "login-email"
                              ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                              : "border-[#102B21]/14"
                          }`}
                        >
                          <Mail
                            className="ml-3.5 h-4 w-4 text-[#465D50]"
                            aria-hidden="true"
                          />
                          <input
                            id="login-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onFocus={() => setFocusedField("login-email")}
                            onBlur={() => setFocusedField(null)}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="demo@dgworld.example"
                            className="min-h-[46px] w-full bg-transparent px-3 text-[15px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="login-password"
                          className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#465D50] mb-1.5"
                        >
                          Password (optional in demo)
                        </label>
                        <div
                          className={`relative flex items-center rounded-[14px] border bg-[#FFFFFF] transition-all ${
                            focusedField === "login-password"
                              ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                              : "border-[#102B21]/14"
                          }`}
                        >
                          <Lock
                            className="ml-3.5 h-4 w-4 text-[#465D50]"
                            aria-hidden="true"
                          />
                          <input
                            id="login-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            value={password}
                            onFocus={() => setFocusedField("login-password")}
                            onBlur={() => setFocusedField(null)}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Leave blank for instant demo login"
                            className="min-h-[46px] w-full bg-transparent px-3 text-[15px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                            className="mr-2 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#465D50] hover:bg-[#102B21]/6 cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-accent flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold cursor-pointer"
                      >
                        {submitting ? "Signing in..." : "Login (Demo Session)"}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <p className="text-center text-[14px] text-[#465D50]">
                        Need a demo profile first?{" "}
                        <button
                          type="button"
                          onClick={() => switchMode("signup")}
                          className="font-semibold text-[#227351] hover:text-[#0D2C1F] underline underline-offset-2 cursor-pointer"
                        >
                          Sign up
                        </button>
                      </p>
                    </motion.form>
                  ) : (
                    <motion.form
                      key="signup-panel"
                      onSubmit={handleSignupSubmit}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, x: 14, scale: 0.99 }
                      }
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: -14, scale: 0.99 }
                      }
                      transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                      className="space-y-4"
                    >
                      <div>
                        <h2 className="font-serif text-[28px] text-[#0D2C1F]">
                          Create demo profile
                        </h2>
                        <p className="mt-1 text-[14px] text-[#465D50]">
                          Submitting forwards you to Sign in so you can enter the
                          demo account cleanly.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="signup-name"
                          className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#465D50] mb-1.5"
                        >
                          Full name
                        </label>
                        <div
                          className={`relative flex items-center rounded-[14px] border bg-[#FFFFFF] transition-all ${
                            focusedField === "signup-name"
                              ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                              : "border-[#102B21]/14"
                          }`}
                        >
                          <User
                            className="ml-3.5 h-4 w-4 text-[#465D50]"
                            aria-hidden="true"
                          />
                          <input
                            id="signup-name"
                            type="text"
                            autoComplete="name"
                            value={fullName}
                            onFocus={() => setFocusedField("signup-name")}
                            onBlur={() => setFocusedField(null)}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Aarav Sharma"
                            className="min-h-[46px] w-full bg-transparent px-3 text-[15px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="signup-email"
                          className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#465D50] mb-1.5"
                        >
                          Email address
                        </label>
                        <div
                          className={`relative flex items-center rounded-[14px] border bg-[#FFFFFF] transition-all ${
                            focusedField === "signup-email"
                              ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                              : "border-[#102B21]/14"
                          }`}
                        >
                          <Mail
                            className="ml-3.5 h-4 w-4 text-[#465D50]"
                            aria-hidden="true"
                          />
                          <input
                            id="signup-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onFocus={() => setFocusedField("signup-email")}
                            onBlur={() => setFocusedField(null)}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="demo@dgworld.example"
                            className="min-h-[46px] w-full bg-transparent px-3 text-[15px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="signup-password"
                            className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#465D50] mb-1.5"
                          >
                            Password (not stored)
                          </label>
                          <div
                            className={`relative flex items-center rounded-[14px] border bg-[#FFFFFF] transition-all ${
                              focusedField === "signup-password"
                                ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                                : "border-[#102B21]/14"
                            }`}
                          >
                            <input
                              id="signup-password"
                              type={showPassword ? "text" : "password"}
                              autoComplete="new-password"
                              value={password}
                              onFocus={() => setFocusedField("signup-password")}
                              onBlur={() => setFocusedField(null)}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Optional demo input"
                              className="min-h-[46px] w-full bg-transparent px-3.5 text-[15px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="signup-confirm"
                            className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#465D50] mb-1.5"
                          >
                            Confirm password
                          </label>
                          <div
                            className={`relative flex items-center rounded-[14px] border bg-[#FFFFFF] transition-all ${
                              focusedField === "signup-confirm"
                                ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                                : "border-[#102B21]/14"
                            }`}
                          >
                            <input
                              id="signup-confirm"
                              type={showPassword ? "text" : "password"}
                              autoComplete="new-password"
                              value={confirmPassword}
                              onFocus={() => setFocusedField("signup-confirm")}
                              onBlur={() => setFocusedField(null)}
                              onChange={(e) =>
                                setConfirmPassword(e.target.value)
                              }
                              placeholder="Confirm input"
                              className="min-h-[46px] w-full bg-transparent px-3.5 text-[15px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-accent flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold cursor-pointer"
                      >
                        {submitting ? "Creating..." : "Create account"}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <p className="text-center text-[14px] text-[#465D50]">
                        Already have a demo profile?{" "}
                        <button
                          type="button"
                          onClick={() => switchMode("login")}
                          className="font-semibold text-[#227351] hover:text-[#0D2C1F] underline underline-offset-2 cursor-pointer"
                        >
                          Login
                        </button>
                      </p>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-8 border-t border-[#102B21]/10 pt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#536358]">
              <span>Third-party OAuth providers unavailable in demo mode</span>
              <Link href="/shop" className="font-semibold text-[#227351] hover:text-[#0D2C1F]">
                Return to storefront →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
