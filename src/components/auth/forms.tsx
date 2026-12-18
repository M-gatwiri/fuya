"use client";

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

  return <form onSubmit={submit} noValidate>
    <label>Email address
      <input type="email" autoComplete="username" required {...register("email")} />
      <small role="alert">{errors.email?.message}</small>
    </label>
    <label>Password
      <input type="password" autoComplete="current-password" required {...register("password")} />
      <small role="alert">{errors.password?.message}</small>
    </label>
    <small role="alert">{errors.root?.message}</small>
    <button disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"}</button>
  </form>;
}

export function Logout() {
  return <button onClick={() => signOut({ redirectTo: "/login" })}>Sign out</button>;
}
