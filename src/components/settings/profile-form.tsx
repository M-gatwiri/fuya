"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileFields, type ProfileFields } from "@/schemas/profile";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const fields = [
  ["name", "Your name", "text", "name"],
  ["businessName", "Business name", "text", "organization"],
  ["email", "Email address", "email", "email"],
  ["phone", "Phone", "tel", "tel"],
  ["website", "Website", "url", "url"],
  ["hours", "Opening hours", "text", "off"],
  ["address", "Business address", "text", "street-address"],
  ["currentPassword", "Current password", "password", "current-password"],
] as const;

export function ProfileForm({ initial }: { initial: ProfileFields }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const { control, register, handleSubmit, reset, setError, formState } = useForm({
    resolver: zodResolver(profileFields), defaultValues: initial, shouldUnregister: true,
  });
  const email = useWatch({ control, name: "email" });
  const { errors, isSubmitting, isDirty } = formState;

  const submit = handleSubmit(async values => {
    setSaved(false);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error.field || "root", { message: result.error.message });
        return;
      }
      reset(profileFields.parse({
        ...values, email: result.email, currentPassword: undefined,
      }));
      setSaved(true);
      router.refresh();
    } catch {
      setError("root", { message: "Could not save your profile. Please try again." });
    }
  });

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold">Business profile</h2>
        <CardDescription>These details appear on your reports. Your email is also used to sign in.</CardDescription>
      </CardHeader>
      <form onSubmit={submit} noValidate className="space-y-6">
        <CardContent>
          <fieldset disabled={isSubmitting} className="grid gap-5 sm:grid-cols-2">
            {fields.map(([name, label, type, autoComplete]) => {
              if (name === "currentPassword" && email?.trim().toLowerCase() === initial.email) return null;
              const required = name === "email" || name === "name" || name === "currentPassword";
              return (
                <label key={name} className="grid content-start gap-2 text-sm font-medium">
                  <span>{label}{required && " *"}</span>
                  <Input type={type} required={required} autoComplete={autoComplete}
                    className="h-11 font-normal" aria-invalid={!!errors[name]}
                    placeholder={name === "website" ? "https://example.com" : undefined}
                    {...register(name)} />
                  {errors[name] && <span role="alert" className="text-destructive">{errors[name].message}</span>}
                </label>
              );
            })}
          </fieldset>
        </CardContent>
        <CardFooter className="flex-wrap gap-4">
          <Button type="submit" disabled={isSubmitting || !isDirty}>
            {isSubmitting ? "Saving…" : "Save changes"}
          </Button>
          {saved && !isDirty && <p role="status" className="text-sm text-primary">Profile saved</p>}
          {errors.root && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
        </CardFooter>
      </form>
    </Card>
  );
}
