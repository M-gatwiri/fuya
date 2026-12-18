"use client";

import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import { useSaveClient } from "@/hooks/use-clients";
import { clientFields, type Client, type ClientFields } from "@/schemas/clients";

const fields = [
  ["name", "Client or company name *", "text"],
  ["website", "Website", "url"],
  ["contactName", "Contact person", "text"],
  ["email", "Email", "email"],
  ["phone", "Phone", "tel"],
  ["reportDay", "Monthly report day (1–31)", "number"],
  ["address", "Address", "text"],
  ["notes", "Private notes · excluded from reports", "textarea"],
] as const;

type Props = { client?: Client; onClose: () => void; onSaved: (client: Client) => void };

export function ClientForm({ client, onClose, onSaved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const save = useSaveClient(client?.id);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<ClientFields>({
    resolver: zodResolver(clientFields),
    defaultValues: Object.fromEntries(fields.map(([key]) => [key, client?.[key] ?? (key === "reportDay" ? null : "")])),
  });

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const submit = handleSubmit(async values => {
    try {
      onSaved(await save.mutateAsync(values));
    } catch (error) {
      const field = error instanceof ApiError && fields.find(([key]) => key === error.field);
      setError(field ? field[0] : "root", {
        message: error instanceof ApiError ? error.message : "Unable to save. Try again.",
      });
    }
  });

  return (
    <dialog ref={dialog} aria-labelledby="client-title" className="m-auto max-h-[90dvh] w-[min(94vw,40rem)] rounded-2xl bg-card p-6 text-foreground shadow-xl backdrop:bg-black/40"
      onCancel={event => { event.preventDefault(); if (!isSubmitting) onClose(); }}>
      <h2 id="client-title" className="mb-6 text-xl font-semibold">{client ? "Edit client" : "Add client"}</h2>
      <form onSubmit={submit} noValidate className="space-y-5">
        <fieldset disabled={isSubmitting} className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label, type]) => (
            <label key={key} className={`grid content-start gap-1.5 text-sm font-medium ${key === "notes" || key === "address" ? "sm:col-span-2" : ""}`}>
              {label}
              {type === "textarea" ? (
                <textarea rows={3} className="rounded-md border border-input p-3 font-normal focus-visible:outline-ring" {...register(key)} />
              ) : (
                <Input type={type} className="h-10 font-normal" required={key === "name"}
                  placeholder={key === "website" ? "https://example.com" : undefined}
                  aria-invalid={!!errors[key]}
                  {...register(key, key === "reportDay" ? {
                    setValueAs: value => value === "" || value == null ? null : Number(value),
                  } : {})} />
              )}
              {errors[key] && <span role="alert" className="text-destructive">{errors[key].message}</span>}
            </label>
          ))}
        </fieldset>
        {errors.root && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={onClose}>Cancel</Button>
          <Button disabled={isSubmitting}>{isSubmitting ? "Saving…" : client ? "Save changes" : "Add client"}</Button>
        </div>
      </form>
    </dialog>
  );
}
