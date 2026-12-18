"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useClients } from "@/hooks/use-clients";
import { useChangeEntry } from "@/hooks/use-entries";
import { ApiError } from "@/lib/api";
import {
  categories, categoryKeys, choices, entryFields, optimisationKeys,
  optimisations, type Entry, type EntryFields,
} from "@/schemas/entries";

const preferenceKey = "fuya.blog.optimisations";

function rememberedChoices() {
  try {
    return choices.parse(JSON.parse(localStorage.getItem(preferenceKey) ?? "[]"));
  } catch {
    return [];
  }
}

type Props = {
  clientId?: string;
  initialDate?: string;
  entry?: Entry;
  onClose: () => void;
  onSaved: () => void;
};

const control = "w-full min-w-0 rounded-md border border-input bg-card px-3 py-2 text-base font-normal focus-visible:outline-ring";
const label = "grid min-w-0 content-start gap-1.5 text-sm font-medium";

export function EntryPanel({ clientId, initialDate, entry, onClose, onSaved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useClients("", false);
  const change = useChangeEntry();
  const [notice, setNotice] = useState("");
  const today = format(new Date(), "yyyy-MM-dd");
  const { register, control: form, reset, setError, setFocus, setValue, handleSubmit,
    formState: { errors, isSubmitting } } = useForm<EntryFields>({
    resolver: zodResolver(entryFields),
    defaultValues: {
      clientId: entry?.clientId ?? clientId ?? "",
      workDate: entry?.workDate ?? initialDate ?? today,
      category: entry?.category ?? "blog",
      description: entry?.description ?? "",
      status: entry?.status ?? "done",
      title: entry?.title ?? "",
      privateNote: entry?.privateNote ?? "",
      url: entry?.url ?? "",
      keyword: entry?.keyword ?? "",
      optimisations: entry?.optimisations ?? rememberedChoices(),
    },
  });
  const category = useWatch({ control: form, name: "category" });

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function error(key: keyof EntryFields | "root") {
    return errors[key] && <span role="alert" className="text-sm text-destructive">{errors[key]?.message}</span>;
  }

  const submit = handleSubmit(async (values, event) => {
    const another = (event?.nativeEvent as SubmitEvent)?.submitter?.getAttribute("value") === "another";
    setNotice("");
    if (values.workDate > today) {
      setError("workDate", { message: "Choose today or an earlier date." });
      return;
    }
    try {
      await change.mutateAsync({ id: entry?.id, fields: values });
    } catch (failure) {
      const field = failure instanceof ApiError && failure.field;
      setError(field && Object.hasOwn(entryFields.shape, field) ? field as keyof EntryFields : "root", {
        message: failure instanceof ApiError ? failure.message : "Could not save. Please try again.",
      });
      return;
    }
    if (values.category === "blog") {
      try {
        localStorage.setItem(preferenceKey, JSON.stringify(values.optimisations ?? []));
      } catch {
        // Browser storage is optional.
      }
    }
    if (!another) return onSaved();
    reset({
      clientId: values.clientId, workDate: values.workDate, category: values.category,
      description: "", title: "", privateNote: "", status: "done", keyword: "", url: "",
      optimisations: values.optimisations,
    });
    setNotice("Saved. Ready for another entry.");
    requestAnimationFrame(() => setFocus("description"));
  });

  const currentMissing = entry && !list.data?.some(client => client.id === entry.clientId);

  return (
    <dialog ref={dialog} aria-labelledby="work-heading"
      className="m-auto h-dvh max-h-dvh w-full max-w-full overscroll-contain bg-card text-foreground shadow-2xl backdrop:bg-black/40 sm:h-auto sm:max-h-[92dvh] sm:w-[94vw] sm:max-w-4xl sm:rounded-2xl"
      onCancel={event => { event.preventDefault(); if (!isSubmitting) onClose(); }}>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-card px-5 py-4 sm:px-8">
        <h2 id="work-heading" className="text-xl font-semibold">{entry ? "Edit work" : "Add work"}</h2>
        <Button variant="ghost" size="icon" disabled={isSubmitting} aria-label="Close" onClick={onClose}><X /></Button>
      </div>
      {list.isPending ? <p className="p-6" role="status">Loading clients…</p>
        : list.isError ? <p className="p-6" role="alert">{list.error.message} <Button variant="link" onClick={() => list.refetch()}>Retry</Button></p>
        : !entry && !list.data.length ? (
          <div className="space-y-4 p-6">
            <p>Add or restore a client before logging work.</p>
            <Button asChild><Link href="/clients" onClick={onClose}>Go to clients</Link></Button>
          </div>
        ) : (
          <form noValidate onSubmit={submit}>
            <fieldset className="grid min-w-0 gap-5 p-5 sm:px-8 sm:py-6" disabled={isSubmitting}>
              <div className="grid gap-4 md:grid-cols-[1fr_1.5fr]">
                <label className={label}>Client
                  <select className={control + " h-10"} required {...register("clientId")}>
                    <option value="">Choose a client</option>
                    {currentMissing && <option value={entry.clientId}>{entry.clientName} (archived)</option>}
                    {list.data.map(client => <option key={client.id} value={client.id}>{client.name}</option>)}
                  </select>
                  {error("clientId")}
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={label}>Date
                    <Input className="h-10" type="date" max={today} required {...register("workDate")} />
                    {error("workDate")}
                  </label>
                  <label className={label}>Category
                    <select className={control + " h-10"} {...register("category", {
                      onChange: event => {
                        if (event.target.value !== "blog") {
                          setValue("url", "");
                          setValue("keyword", "");
                        }
                      },
                    })}>
                      {categoryKeys.map(key => <option key={key} value={key}>{categories[key]}</option>)}
                    </select>
                    {error("category")}
                  </label>
                </div>
              </div>
              <label className={label}>Description
                <textarea required rows={4} className={control} placeholder="What did you work on?" {...register("description")} />
                {error("description")}
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={label}>Title (optional)
                  <Input className="h-10" {...register("title")} />
                  {error("title")}
                </label>
                <label className={label}>Status
                  <select className={control + " h-10"} {...register("status")}>
                    <option value="done">Done</option>
                    <option value="in_progress">In progress</option>
                  </select>
                </label>
              </div>
              {category === "blog" && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={label}>Page URL
                      <Input className="h-10" type="url" placeholder="https://example.com/article" {...register("url")} />
                      {error("url")}
                    </label>
                    <label className={label}>Target keyword
                      <Input className="h-10" {...register("keyword")} />
                      {error("keyword")}
                    </label>
                  </div>
                  <fieldset className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
                    <legend className="mb-3 font-medium">Optimisations applied</legend>
                    {optimisationKeys.map(key => (
                      <label key={key} className="flex items-center gap-2">
                        <input type="checkbox" className="size-4 accent-primary" value={key} {...register("optimisations")} />
                        {optimisations[key]}
                      </label>
                    ))}
                    {error("optimisations")}
                  </fieldset>
                </>
              )}
              <label className={label}>Private note · excluded from reports
                <textarea rows={2} className={control} {...register("privateNote")} />
                {error("privateNote")}
              </label>
            </fieldset>
            <div className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t bg-card p-4 sm:px-8">
              {notice && <p role="status" className="w-full text-sm text-primary">{notice}</p>}
              {error("root")}
              <Button disabled={isSubmitting} type="submit">{isSubmitting ? "Saving…" : "Save"}</Button>
              {!entry && <Button disabled={isSubmitting} type="submit" variant="outline" value="another">Save and add another</Button>}
            </div>
          </form>
        )}
    </dialog>
  );
}
