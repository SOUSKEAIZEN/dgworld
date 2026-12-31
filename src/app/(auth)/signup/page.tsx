import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthExperience } from "@/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a demo storefront profile on DG World.",
};

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="dg-container py-16">Loading sign up...</div>}>
      <AuthExperience initialMode="signup" />
    </Suspense>
  );
}
