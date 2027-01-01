"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, LayoutGroup, m, useReducedMotion } from "motion/react";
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
import { AuthProductShowcase } from "@/components/auth/AuthProductShowcase";

const AUTH_PILL_SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 30,
  mass: 0.8,
};

const FORM_VARIANTS = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 22 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -22 }),
};

export function AuthExperience() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const routeMode: "login" | "signup" = pathname?.startsWith("/signup")
    ? "signup"
    : "login";

  const [optimisticMode, setOptimisticMode] = useOptimistic(routeMode);
  const [, startNavTransition] = useTransition();
  const mode = optimisticMode;

  const [hoveredMode, setHoveredMode] = useState<"login" | "signup" | null>(
    null
  );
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

  // Prefetch alternate auth route so route-backed pill switches run instantaneously
  useEffect(() => {
    router.prefetch("/login");
    router.prefetch("/signup");
  }, [router]);

  const slideDir = mode === "signup" ? 1 : -1;
  const pillTarget = hoveredMode ?? mode;

  const switchMode = (nextMode: "login" | "signup") => {
    setHoveredMode(null);
    if (nextMode === mode) return;
    setErrorMsg(null);
    const qs = rawReturnTo
      ? `?returnTo=${encodeURIComponent(safeReturnTo)}`
      : "";
    startNavTransition(() => {
      setOptimisticMode(nextMode);
      router.push(`/${nextMode}${qs}`, { scroll: false });
    });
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
      const qs = rawReturnTo
        ? `?returnTo=${encodeURIComponent(safeReturnTo)}`
        : "";
      startNavTransition(() => {
        setOptimisticMode("login");
        router.push(`/login${qs}`, { scroll: false });
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[1040px] overflow-hidden rounded-[24px] sm:rounded-[30px] border border-[#102B21]/10 bg-[#FFFDF6] shadow-[0_28px_80px_rgba(13,44,31,0.13),0_6px_20px_rgba(13,44,31,0.06)]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANEL: Immersive Emerald Showroom + 3D Product Trio */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0B251A] via-[#123929] to-[#1E6347] px-4 py-3 sm:px-7 sm:py-4 lg:col-span-6 lg:px-8 lg:py-7 text-[#FFF9EB]">
          {/* Soft subtle emerald depth lights inside showroom panel */}
          <div
            aria-hidden="true"
            className="ambient-orb pointer-events-none absolute -top-14 -right-12 h-44 w-44 rounded-full bg-[#97CFB8]/16 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="ambient-orb pointer-events-none hidden lg:block absolute -bottom-16 -left-14 h-52 w-52 rounded-full bg-[#97CFB8]/12 blur-3xl"
          />

          <div className="relative z-10 flex items-center justify-between gap-3 lg:block">
            <div>
              <span className="hidden lg:inline-block font-mono text-[11px] uppercase tracking-[0.12em] text-[#97CFB8]/90 mb-2">
                Digital Software Boutique
              </span>
              <h1 className="font-serif text-[clamp(22px,3vw,38px)] font-medium leading-[1.06] tracking-[-0.03em]">
                Welcome to{" "}
                <br className="hidden lg:block" />
                <em className="italic font-normal text-[#97CFB8]">
                  your digital world.
                </em>
              </h1>
              <p className="hidden lg:block mt-2.5 max-w-[380px] text-[14px] leading-[1.55] text-[#CBE0D4]">
                Curated Windows, Microsoft Office and Server software ready for your workspace.
              </p>
            </div>

            {/* Mobile compact layered miniature / Desktop 3D Product Trio */}
            <div className="lg:mt-4">
              <AuthProductShowcase mode={mode} />
            </div>
          </div>

          <div className="relative z-10 hidden lg:flex items-center justify-between border-t border-[#97CFB8]/15 pt-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#CBE0D4]/80">
            <span>Windows · Office · Server</span>
            <span className="text-[#97CFB8]">
              {mode === "login" ? "Account access" : "Profile setup"}
            </span>
          </div>
        </div>

        {/* RIGHT PANEL: Opaque Warm Cream Form (consistent height avoids jumps) */}
        <div className="flex flex-col justify-center bg-[#FFFDF6] px-4 py-3.5 sm:px-7 sm:py-5 lg:col-span-6 lg:px-8 lg:py-6">
          {/* Persistent Navbar-Style Liquid-Glass Floating Pill Toggle */}
          <div className="flex items-center justify-between gap-3">
            <LayoutGroup id="auth-mode-switch">
              <div
                data-testid="auth-mode-switch"
                role="group"
                aria-label="Authentication mode"
                onMouseLeave={() => setHoveredMode(null)}
                onBlurCapture={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setHoveredMode(null);
                  }
                }}
                className="relative inline-flex items-center gap-1 rounded-full border border-[#102B21]/10 bg-gradient-to-b from-[#F5EEDB] to-[#F9F4E6] p-1 shadow-[inset_0_1px_3px_rgba(13,44,31,0.06),0_1px_0_rgba(255,255,255,0.85)]"
              >
                {(
                  [
                    { key: "login", label: "Sign in" },
                    { key: "signup", label: "Create account" },
                  ] as const
                ).map((tab) => {
                  const isActiveRoute = mode === tab.key;
                  const showPill = pillTarget === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      aria-pressed={isActiveRoute}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") {
                          setHoveredMode(tab.key);
                        }
                      }}
                      onFocus={(e) => {
                        if (e.currentTarget.matches(":focus-visible")) {
                          setHoveredMode(tab.key);
                        }
                      }}
                      onClick={() => switchMode(tab.key)}
                      className={`relative min-h-[34px] rounded-full px-4 py-1 text-[13px] font-semibold leading-none transition-colors duration-150 cursor-pointer ${
                        showPill
                          ? "text-[#FFF9EB]"
                          : "text-[#465D50] hover:text-[#0D2C1F]"
                      }`}
                    >
                      {showPill && (
                        <m.span
                          layoutId="auth-mode-pill"
                          data-testid="auth-mode-pill"
                          aria-hidden="true"
                          initial={false}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.01 }
                              : AUTH_PILL_SPRING
                          }
                          className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-full bg-gradient-to-b from-[#1A513B] via-[#103828] to-[#0B281C] border border-[#97CFB8]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-1px_0_rgba(13,44,31,0.45),0_4px_14px_rgba(13,44,31,0.24)]"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-3 top-[1px] h-[1px] rounded-full bg-gradient-to-r from-white/15 via-white/70 to-white/15"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(151,207,184,0.26),transparent_65%)]"
                          />
                        </m.span>
                      )}
                      <span className="relative z-10 whitespace-nowrap">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Single Compact Demo Credential Warning */}
          <div className="mt-2.5 sm:mt-3 flex items-center gap-2 rounded-[12px] bg-[#DDE9DF]/65 border border-[#227351]/20 px-3 py-1.5 sm:py-2 text-[12px] leading-snug text-[#0D2C1F]">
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
              className="mt-2 flex items-center gap-2 rounded-[12px] bg-[#0D2C1F] px-3 py-2 text-[12px] text-[#FFF9EB]"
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
              className="mt-2 rounded-[12px] bg-[#F7F0DF] border border-[#227351]/30 px-3 py-2 text-[12.5px] font-semibold text-[#0D2C1F]"
            >
              {errorMsg}
            </div>
          )}

          {/* Synchronized Horizontal Form Stage (popLayout overlaps exit cleanly in lockstep with pill spring) */}
          <div className="relative mt-3 sm:mt-3.5 overflow-x-clip lg:min-h-[348px] flex flex-col justify-center">
            <AnimatePresence mode="popLayout" initial={false} custom={slideDir}>
              {mode === "login" ? (
                <m.form
                  key="login-panel"
                  custom={slideDir}
                  variants={prefersReducedMotion ? undefined : FORM_VARIANTS}
                  initial={prefersReducedMotion ? { opacity: 1 } : "enter"}
                  animate="center"
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          ...FORM_VARIANTS.exit(slideDir),
                          transition: { duration: 0.16, ease: "easeOut" },
                        }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : AUTH_PILL_SPRING
                  }
                  onSubmit={handleLoginSubmit}
                  className="w-full space-y-3"
                >
                  <h2 className="font-serif text-[23px] sm:text-[24px] leading-tight text-[#0D2C1F]">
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
                      <m.span
                        animate={
                          !prefersReducedMotion &&
                          focusedField === "login-email"
                            ? { scale: 1.08 }
                            : { scale: 1 }
                        }
                        transition={{ type: "spring", stiffness: 420, damping: 24 }}
                        className="ml-3 flex items-center"
                      >
                        <Mail
                          className={`h-4 w-4 transition-colors ${
                            focusedField === "login-email"
                              ? "text-[#227351]"
                              : "text-[#465D50]"
                          }`}
                          aria-hidden="true"
                        />
                      </m.span>
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onFocus={() => setFocusedField("login-email")}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="demo@dgworld.example"
                        className="min-h-[40px] sm:min-h-[42px] w-full bg-transparent px-3 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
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
                      <m.span
                        animate={
                          !prefersReducedMotion &&
                          focusedField === "login-password"
                            ? { scale: 1.08 }
                            : { scale: 1 }
                        }
                        transition={{ type: "spring", stiffness: 420, damping: 24 }}
                        className="ml-3 flex items-center"
                      >
                        <Lock
                          className={`h-4 w-4 transition-colors ${
                            focusedField === "login-password"
                              ? "text-[#227351]"
                              : "text-[#465D50]"
                          }`}
                          aria-hidden="true"
                        />
                      </m.span>
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onFocus={() => setFocusedField("login-password")}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Leave blank for demo login"
                        className="min-h-[40px] sm:min-h-[42px] w-full bg-transparent px-3 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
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

                  <m.button
                    type="submit"
                    disabled={submitting}
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    transition={{ type: "spring", stiffness: 420, damping: 26 }}
                    className="btn-accent mt-1 flex min-h-[44px] sm:min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 text-[14.5px] font-semibold cursor-pointer"
                  >
                    {submitting ? "Signing in..." : "Login (Demo Session)"}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </m.button>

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
                  custom={slideDir}
                  variants={prefersReducedMotion ? undefined : FORM_VARIANTS}
                  initial={prefersReducedMotion ? { opacity: 1 } : "enter"}
                  animate="center"
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          ...FORM_VARIANTS.exit(slideDir),
                          transition: { duration: 0.16, ease: "easeOut" },
                        }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : AUTH_PILL_SPRING
                  }
                  onSubmit={handleSignupSubmit}
                  className="w-full space-y-2.5"
                >
                  <h2 className="font-serif text-[23px] sm:text-[24px] leading-tight text-[#0D2C1F]">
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
                      <m.span
                        animate={
                          !prefersReducedMotion &&
                          focusedField === "signup-name"
                            ? { scale: 1.08 }
                            : { scale: 1 }
                        }
                        transition={{ type: "spring", stiffness: 420, damping: 24 }}
                        className="ml-3 flex items-center"
                      >
                        <User
                          className={`h-4 w-4 transition-colors ${
                            focusedField === "signup-name"
                              ? "text-[#227351]"
                              : "text-[#465D50]"
                          }`}
                          aria-hidden="true"
                        />
                      </m.span>
                      <input
                        id="signup-name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onFocus={() => setFocusedField("signup-name")}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="min-h-[38px] sm:min-h-[40px] w-full bg-transparent px-3 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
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
                      <m.span
                        animate={
                          !prefersReducedMotion &&
                          focusedField === "signup-email"
                            ? { scale: 1.08 }
                            : { scale: 1 }
                        }
                        transition={{ type: "spring", stiffness: 420, damping: 24 }}
                        className="ml-3 flex items-center"
                      >
                        <Mail
                          className={`h-4 w-4 transition-colors ${
                            focusedField === "signup-email"
                              ? "text-[#227351]"
                              : "text-[#465D50]"
                          }`}
                          aria-hidden="true"
                        />
                      </m.span>
                      <input
                        id="signup-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onFocus={() => setFocusedField("signup-email")}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="demo@dgworld.example"
                        className="min-h-[38px] sm:min-h-[40px] w-full bg-transparent px-3 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:gap-2.5 sm:grid-cols-2">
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
                          className="min-h-[38px] sm:min-h-[40px] w-full bg-transparent pl-3 pr-1 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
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
                          className="min-h-[38px] sm:min-h-[40px] w-full bg-transparent pl-3 pr-1 text-[14.5px] text-[#102B21] placeholder:text-[#536358]/70 focus:outline-none"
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

                  <m.button
                    type="submit"
                    disabled={submitting}
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    transition={{ type: "spring", stiffness: 420, damping: 26 }}
                    className="btn-accent mt-1 flex min-h-[44px] sm:min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 text-[14.5px] font-semibold cursor-pointer"
                  >
                    {submitting ? "Creating..." : "Create account"}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </m.button>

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
