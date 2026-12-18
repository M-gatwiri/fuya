"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { forgotSchema, minimumPasswordLength, resetSchema } from "@/schemas/auth";
import { ApiError, requestJson } from "@/lib/api";

const resetFields = resetSchema.pick({ password: true })
  .extend({ confirm: resetSchema.shape.password })
  .refine(fields => fields.password === fields.confirm, {
    path: ["confirm"], message: "Passwords do not match.",
  });

function message(error: unknown) {
  return error instanceof ApiError ? error.message : "Unable to connect. Try again.";
}

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, setError, formState: { isSubmitting, errors } } = useForm({
    resolver: zodResolver(forgotSchema),
  });
  if (sent) return <p role="status">If this address belongs to your account, check your inbox for a reset link. It expires in 30 minutes.</p>;
  return (
    <form className="grid gap-4" noValidate onSubmit={handleSubmit(async values => {
      try {
        await requestJson("/api/password/forgot", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values),
        });
        setSent(true);
      } catch (error) {
        setError("root", { message: message(error) });
      }
    })}>
      <p className="text-sm text-muted-foreground">Enter your sign-in email to receive a password reset link.</p>
      <label className="grid gap-2 text-sm font-medium">Email address
        <Input type="email" autoComplete="email" required {...register("email")} />
      </label>
      <p role="alert" className="text-sm text-destructive empty:hidden">{errors.email?.message || errors.root?.message}</p>
      <Button disabled={isSubmitting}>{isSubmitting ? "Requesting…" : "Send reset link"}</Button>
    </form>
  );
}

export function ResetForm() {
  const [changed, setChanged] = useState(false);
  const { register, handleSubmit, setError, formState: { isSubmitting, errors } } = useForm({
    resolver: zodResolver(resetFields),
  });
  if (changed) return <p role="status">Password updated. Sign in with your new password.</p>;
  return (
    <form className="grid gap-4" noValidate onSubmit={handleSubmit(async ({ password }) => {
      const token = window.location.hash.slice(1);
      try {
        await requestJson("/api/password/reset", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, password }),
        });
        window.history.replaceState(null, "", window.location.pathname);
        setChanged(true);
      } catch (error) {
        setError("root", { message: message(error) });
      }
    })}>
      <p className="text-sm text-muted-foreground">Use at least {minimumPasswordLength} characters, up to 72 UTF-8 bytes.</p>
      {(["password", "confirm"] as const).map(key => (
        <label key={key} className="grid gap-2 text-sm font-medium">
          {key === "password" ? "New password" : "Confirm new password"}
          <Input type="password" autoComplete="new-password" required {...register(key)} />
          {errors[key] && <span className="text-destructive" role="alert">{errors[key].message}</span>}
        </label>
      ))}
      <p role="alert" className="text-sm text-destructive empty:hidden">{errors.root?.message}</p>
      <Button disabled={isSubmitting}>{isSubmitting ? "Updating…" : "Update password"}</Button>
      <Link className="text-center text-sm text-primary hover:underline" href="/login/forgot">Request a new link</Link>
    </form>
  );
}
