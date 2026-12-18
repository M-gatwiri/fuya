"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { signIn, signOut } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { credentials } from "@/schemas/auth";

export function LoginForm() {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(credentials) });

  const submit = handleSubmit(async values => {
    try {
      const result = await signIn("credentials", { ...values, redirect: false, redirectTo: "/" });
      if (result?.error === "CredentialsSignin") {
        setError("root", { message: "Email or password is incorrect." });
        return;
      }
      if (!result?.ok || result.error) throw new Error();
      window.location.replace("/");
    } catch {
      setError("root", { message: "Could not sign in. Please try again." });
    }
  });

  return <form className="space-y-5" onSubmit={submit} noValidate>
    <label className="grid gap-2 text-sm font-semibold">Email address
      <Input className="h-11 text-base font-normal" aria-invalid={!!errors.email} type="email" autoComplete="username" required {...register("email")} />
      <small className="text-sm font-normal text-destructive empty:hidden" role="alert">{errors.email?.message}</small>
    </label>
    <label className="grid gap-2 text-sm font-semibold">Password
      <Input className="h-11 text-base font-normal" aria-invalid={!!errors.password} type="password" autoComplete="current-password" required {...register("password")} />
      <small className="text-sm font-normal text-destructive empty:hidden" role="alert">{errors.password?.message}</small>
    </label>
    <Link className="block text-right text-sm font-medium text-primary hover:underline" href="/login/forgot">Forgot password?</Link>
    <small className="text-sm font-normal text-destructive empty:hidden" role="alert">{errors.root?.message}</small>
    <Button type="submit" className="h-11 w-full text-base" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"}</Button>
  </form>;
}

export function Logout({ compact = false }: { compact?: boolean }) {
  return (
    <Button variant="ghost" size={compact ? "icon" : "default"} aria-label="Sign out"
      className="text-primary md:-ml-3" onClick={() => signOut({ redirectTo: "/login" })}>
      <LogOut aria-hidden="true" />
      {!compact && "Sign out"}
    </Button>
  );
}
