import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthExperience } from "@/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign into the DG World demo customer account.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="dg-container py-16">Loading sign in...</div>}>
      <AuthExperience initialMode="login" />
    </Suspense>
  );
}
