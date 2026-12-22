"use client";

import { useEffect, useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import { Bookmark, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  getDoctorDisplayName,
  getDoctorSpecialty,
  formatConsultationFee,
} from "@/components/specialists/doctor-card";
import { Button } from "@/components/ui/button";
import {
  workspaceService,
  type SavedSpecialist,
} from "@/lib/api/services/workspace.service";

export function SavedSpecialistsClient() {
  const [items, setItems] = useState<SavedSpecialist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setIsLoading(true);
    const result = await workspaceService.listSaved();
    if (result.success) {
      setItems(result.data);
    } else {
      toast.error(result.error.message || "Unable to load saved specialists.");
    }
    setIsLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function remove(entry: SavedSpecialist) {
    const doctorId = entry.doctorId ?? entry.doctor?.id;
    if (!doctorId) return;
    setBusyId(entry.id);
    const result = await workspaceService.removeSaved(doctorId);
    if (result.success) {
      toast.success("Specialist removed from your saved list.");
      await load();
    } else {
      toast.error(result.error.message || "Unable to remove specialist.");
    }
    setBusyId(null);
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-b border-border pb-8">
        <p className="font-mono text-xs font-medium text-muted-foreground">
          Wishlist
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          Saved specialists
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Bookmarked doctors for quick booking and follow-up.
        </p>
      </div>

      {isLoading ? (
        <div className="mt-8 grid gap-4">
          <div className="h-28 animate-pulse rounded-panel bg-muted" />
          <div className="h-28 animate-pulse rounded-panel bg-muted" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-panel border border-dashed border-border bg-card px-5 py-12 text-center">
          <Bookmark className="mx-auto size-6 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 font-medium">No saved specialists yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Open a specialist profile and save it to see it here.
          </p>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/specialists">Browse specialists</Link>
          </Button>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4">
          {items.map((entry) => {
            const doctor = entry.doctor;
            const doctorId = entry.doctorId ?? doctor?.id;
            return (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-panel border border-border bg-card p-5"
              >
                <div>
                  <h2 className="text-base font-semibold">
                    {doctor ? getDoctorDisplayName(doctor) : "Saved specialist"}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {doctor ? getDoctorSpecialty(doctor) : "Specialist details unavailable"}
                    {doctor?.location ? ` · ${doctor.location}` : ""}
                    {doctor ? ` · ${formatConsultationFee(doctor.consultationFee)}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  {doctorId ? (
                    <Button asChild size="sm">
                      <Link href={`/specialists/${encodeURIComponent(doctorId)}` as Route}>
                        View profile
                      </Link>
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busyId === entry.id}
                    onClick={() => void remove(entry)}
                  >
                    {busyId === entry.id ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="size-4" aria-hidden="true" />
                    )}
                    Remove
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
