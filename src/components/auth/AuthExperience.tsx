"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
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
    <div className="surface-opaque w-full max-w-[920px] overflow-hidden rounded-[24px] sm:rounded-[28px]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANEL: Animated Emerald Welcome Showcase (compact header on mobile) */}
        <div className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-[#0D2C1F] via-[#143D2C] to-[#227351] px-5 py-4 sm:px-7 sm:py-5 lg:col-span-5 lg:p-9 text-[#FFF9EB]">
          {/* Decorative animated glass orbs & frame layers */}
          <div
            aria-hidden="true"
            className="ambient-orb pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-[#97CFB8]/16 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="ambient-orb pointer-events-none hidden lg:block absolute -bottom-16 -left-14 h-48 w-48 rounded-full bg-[#97CFB8]/12 blur-2xl"
          />

          <div className="relative z-10 flex items-center justify-between gap-4 lg:block">
            <h1 className="font-serif text-[clamp(24px,3.2vw,38px)] font-medium leading-[1.08] tracking-[-0.03em]">
              Welcome to{" "}
              <br className="hidden lg:block" />
              <em className="italic font-normal text-[#97CFB8]">
                your digital world.
              </em>
            </h1>

            {/* Minimal architectural translucent glass layers (desktop only) */}
            <div
              aria-hidden="true"
              className="hidden lg:block mt-7 relative h-24 w-44"
            >
              <div className="absolute inset-0 translate-x-3 translate-y-2 rotate-3 rounded-[18px] border border-[#97CFB8]/22 bg-[#FFF9EB]/6" />
              <div className="absolute inset-0 -rotate-2 rounded-[18px] border border-[#97CFB8]/30 bg-gradient-to-br from-[#FFF9EB]/14 to-[#97CFB8]/8 shadow-lg" />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Opaque Warm Cream Form (consistent height avoids jumps) */}
        <div className="flex flex-col justify-center bg-[#FFFDF6] px-5 py-4 sm:px-7 sm:py-5 lg:col-span-7 lg:px-8 lg:py-6">
          {/* Sign in / Create account Switch */}
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex rounded-full bg-[#F7F0DF] p-1 border border-[#102B21]/10">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`min-h-[34px] rounded-full px-4 text-[13px] font-semibold transition-all duration-150 cursor-pointer ${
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
                className={`min-h-[34px] rounded-full px-4 text-[13px] font-semibold transition-all duration-150 cursor-pointer ${
                  mode === "signup"
                    ? "bg-[#0D2C1F] text-[#FFF9EB] shadow-xs"
                    : "text-[#465D50] hover:text-[#0D2C1F]"
                }`}
              >
                Create account
              </button>
            </div>
          </div>

          {/* Single Compact Demo Credential Warning */}
          <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-[#DDE9DF]/65 border border-[#227351]/20 px-3 py-2 text-[12px] leading-snug text-[#0D2C1F]">
            <Info
              className="h-3.5 w-3.5 shrink-0 text-[#227351]"
              aria-hidden="true"
            />
            <span>
              <strong>Demo mode:</strong> Do not enter real passwords or
              credentials.
            </span>
          </div>

          {pendingSignupNotice && mode === "login" && (
            <div
              role="status"
              className="mt-2.5 flex items-center gap-2 rounded-[12px] bg-[#0D2C1F] px-3 py-2 text-[12px] text-[#FFF9EB]"
            >
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-[#97CFB8]"
                aria-hidden="true"
              />
              <span>{pendingSignupNotice}</span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-2.5 rounded-[12px] bg-[#F7F0DF] border border-[#227351]/30 px-3 py-2 text-[12.5px] font-semibold text-[#0D2C1F]"
            >
              {errorMsg}
            </div>
          )}

          {/* Smooth Horizontal Form Stage (overflow-x-clip prevents animation scrollbars; fixed desktop stage height prevents jumps) */}
          <div className="mt-3.5 overflow-x-clip lg:min-h-[348px] flex flex-col justify-center">
            <AnimatePresence mode="wait" initial={false}>
              {mode === "login" ? (
                <m.form
                  key="login-panel"
                  onSubmit={handleLoginSubmit}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, x: -16 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: 16 }
                  }
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  className="space-y-3"
                >
                  <h2 className="font-serif text-[24px] leading-tight text-[#0D2C1F]">
                    Sign in to demo account
                  </h2>

                  <div>
                    <label
                      htmlFor="login-email"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#465D50] mb-1"
                    >
                      Email address
                    </label>
                    <div
                      className={`relative flex items-center rounded-[12px] border bg-[#FFFFFF] transition-all duration-150 ${
                        focusedField === "login-email"
                          ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                          : "border-[#102B21]/14"
                      }`}
                    >
                      <Mail
                        className="ml-3 h-4 w-4 text-[#465D50]"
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
                        className="min-h-[42px] w-full bg-transparent px-3 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#465D50] mb-1"
                    >
                      Password
                    </label>
                    <div
                      className={`relative flex items-center rounded-[12px] border bg-[#FFFFFF] transition-all duration-150 ${
                        focusedField === "login-password"
                          ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                          : "border-[#102B21]/14"
                      }`}
                    >
                      <Lock
                        className="ml-3 h-4 w-4 text-[#465D50]"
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
                        placeholder="Leave blank for demo login"
                        className="min-h-[42px] w-full bg-transparent px-3 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="mr-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#465D50] hover:bg-[#102B21]/6 cursor-pointer"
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
                    className="btn-accent mt-1 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 text-[14.5px] font-semibold cursor-pointer"
                  >
                    {submitting ? "Signing in..." : "Login (Demo Session)"}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <p className="text-center text-[13px] text-[#465D50]">
                    Need a demo profile?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signup")}
                      className="font-semibold text-[#227351] hover:text-[#0D2C1F] underline underline-offset-2 cursor-pointer"
                    >
                      Sign up
                    </button>
                  </p>
                </m.form>
              ) : (
                <m.form
                  key="signup-panel"
                  onSubmit={handleSignupSubmit}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, x: 16 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: -16 }
                  }
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  className="space-y-2.5"
                >
                  <h2 className="font-serif text-[24px] leading-tight text-[#0D2C1F]">
                    Create demo profile
                  </h2>

                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#465D50] mb-1"
                    >
                      Full name
                    </label>
                    <div
                      className={`relative flex items-center rounded-[12px] border bg-[#FFFFFF] transition-all duration-150 ${
                        focusedField === "signup-name"
                          ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                          : "border-[#102B21]/14"
                      }`}
                    >
                      <User
                        className="ml-3 h-4 w-4 text-[#465D50]"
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
                        className="min-h-[40px] w-full bg-transparent px-3 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#465D50] mb-1"
                    >
                      Email address
                    </label>
                    <div
                      className={`relative flex items-center rounded-[12px] border bg-[#FFFFFF] transition-all duration-150 ${
                        focusedField === "signup-email"
                          ? "border-[#227351] ring-2 ring-[#97CFB8]/45"
                          : "border-[#102B21]/14"
                      }`}
                    >
                      <Mail
                        className="ml-3 h-4 w-4 text-[#465D50]"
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
                        className="min-h-[40px] w-full bg-transparent px-3 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="signup-password"
                        className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#465D50] mb-1"
                      >
                        Password
                      </label>
                      <div
                        className={`relative flex items-center rounded-[12px] border bg-[#FFFFFF] transition-all duration-150 ${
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
                          placeholder="Optional input"
                          className="min-h-[40px] w-full bg-transparent pl-3 pr-1 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          className="mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#465D50] hover:bg-[#102B21]/6 cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-confirm"
                        className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#465D50] mb-1"
                      >
                        Confirm password
                      </label>
                      <div
                        className={`relative flex items-center rounded-[12px] border bg-[#FFFFFF] transition-all duration-150 ${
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
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Confirm input"
                          className="min-h-[40px] w-full bg-transparent pl-3 pr-1 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          className="mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#465D50] hover:bg-[#102B21]/6 cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-accent mt-1 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 text-[14.5px] font-semibold cursor-pointer"
                  >
                    {submitting ? "Creating..." : "Create account"}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <p className="text-center text-[13px] text-[#465D50]">
                    Already have a demo profile?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-semibold text-[#227351] hover:text-[#0D2C1F] underline underline-offset-2 cursor-pointer"
                    >
                      Login
                    </button>
                  </p>
                </m.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
