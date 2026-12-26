"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BadgeCheck, Loader2, Stethoscope } from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Department, Doctor } from "@/lib/api/models";
import { departmentsService } from "@/lib/api/services/departments.service";
import { doctorsService } from "@/lib/api/services/doctors.service";

const EMPTY_FORM = {
  department: "",
  specialization: "",
  qualification: "",
  experienceYears: "0",
  consultationFee: "0",
  location: "",
  bio: "",
  licenseNumber: "",
  medicalConditions: "",
  isAvailable: true,
};

type ProfileForm = typeof EMPTY_FORM;

function formFromDoctor(doctor: Doctor): ProfileForm {
  return {
    department: doctor.departmentId ?? doctor.department?.id ?? "",
    specialization: doctor.specialization ?? doctor.specialty ?? "",
    qualification: doctor.qualification ?? "",
    experienceYears: String(doctor.experienceYears ?? 0),
    consultationFee: String(doctor.consultationFee ?? 0),
    location: doctor.location ?? "",
    bio: doctor.bio ?? "",
    licenseNumber: doctor.licenseNumber ?? "",
    medicalConditions: (doctor.medicalConditions ?? doctor.conditions ?? []).join(", "),
    isAvailable: doctor.isAvailable ?? true,
  };
}

export function DoctorProfileEditor() {
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoadError(null);
      const [departmentsResult, mineResult] = await Promise.all([
        departmentsService.list(),
        doctorsService.getMine(),
      ]);
      if (departmentsResult.success) {
        setDepartments(departmentsResult.data);
        const first = departmentsResult.data[0]?.id ?? "";
        setForm((previous) => ({
          ...previous,
          department: previous.department || first,
        }));
      } else {
        setLoadError(
          departmentsResult.error.message ||
            "Unable to load departments from WeCare-Server."
        );
      }
      if (mineResult.success) {
        setDoctor(mineResult.data);
        setForm(formFromDoctor(mineResult.data));
      } else if (mineResult.status !== 404) {
        setLoadError(
          mineResult.error.message ||
            "Unable to load your clinical profile from WeCare-Server."
        );
      }
      setIsLoading(false);
    }
    void load();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (!form.department || !form.specialization.trim()) {
      setFormError("Department and specialization are required.");
      return;
    }
    setIsSaving(true);
    const payload = {
      department: form.department,
      specialization: form.specialization.trim(),
      qualification: form.qualification.trim() || null,
      experienceYears: Number(form.experienceYears || 0),
      consultationFee: Number(form.consultationFee || 0),
      location: form.location.trim() || null,
      bio: form.bio.trim() || null,
      licenseNumber: form.licenseNumber.trim() || null,
      medicalConditions: form.medicalConditions
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      isAvailable: form.isAvailable,
    };

    try {
      const result = doctor
        ? await doctorsService.updateMine(payload)
        : await doctorsService.createMine(payload);
      if (result.success) {
        setDoctor(result.data);
        setForm(formFromDoctor(result.data));
        toast.success(
          doctor ? "Clinical profile updated." : "Clinical profile created."
        );
      } else {
        setFormError(
          result.error.message || "Unable to save clinical profile."
        );
      }
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save clinical profile."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <section
        role="status"
        aria-live="polite"
        className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14"
      >
        <div className="h-10 w-64 animate-pulse rounded-control bg-muted" />
        <div className="mt-3 h-5 w-96 max-w-full animate-pulse rounded-control bg-muted" />
        <div className="mt-8 h-96 animate-pulse rounded-panel bg-muted" />
        <span className="sr-only">Loading clinical profile...</span>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-b border-border pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {loadError
            ? "Clinical profile unavailable"
            : doctor
              ? "Update your professional profile"
              : "Create your professional profile"}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-pretty text-muted-foreground">
          Verified profiles appear in the public specialist directory and let
          patients book your consultation slots.
        </p>
        {doctor ? (
          <p className="mt-3 flex items-center gap-2 text-sm font-medium text-brand-800">
            <BadgeCheck className="size-4" aria-hidden="true" />
            Profile is stored in WeCare-Server
          </p>
        ) : null}
      </div>

      {loadError ? (
        <div className="mt-6">
          <FormAlert
            title="Unable to load clinical profile"
            message={loadError}
          />
        </div>
      ) : (
      <form
        onSubmit={handleSubmit}
        aria-busy={isSaving}
        className="mt-6 grid gap-4 rounded-panel border border-border bg-card p-5 sm:grid-cols-2"
      >
        <div className="grid gap-1.5">
          <Label htmlFor="doctor-department">Department</Label>
          <Select
            value={form.department}
            onValueChange={(value) => setForm((f) => ({ ...f, department: value }))}
          >
            <SelectTrigger id="doctor-department" className="w-full">
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((department) => (
                <SelectItem key={department.id} value={department.id}>
                  {department.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="doctor-specialization">Specialization</Label>
          <Input
            id="doctor-specialization"
            value={form.specialization}
            onChange={(e) => setForm((f) => ({ ...f, specialization: e.target.value }))}
            required
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="doctor-qualification">Qualification</Label>
          <Input
            id="doctor-qualification"
            value={form.qualification}
            onChange={(e) => setForm((f) => ({ ...f, qualification: e.target.value }))}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="doctor-license">License number</Label>
          <Input
            id="doctor-license"
            value={form.licenseNumber}
            onChange={(e) => setForm((f) => ({ ...f, licenseNumber: e.target.value }))}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="doctor-experience">Experience (years)</Label>
          <Input
            id="doctor-experience"
            type="number"
            min={0}
            max={80}
            value={form.experienceYears}
            onChange={(e) => setForm((f) => ({ ...f, experienceYears: e.target.value }))}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="doctor-fee">Consultation fee (USD)</Label>
          <Input
            id="doctor-fee"
            type="number"
            min={0}
            value={form.consultationFee}
            onChange={(e) => setForm((f) => ({ ...f, consultationFee: e.target.value }))}
            required
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="doctor-location">Location / clinic</Label>
          <Input
            id="doctor-location"
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="doctor-conditions">Conditions treated (comma separated)</Label>
          <Input
            id="doctor-conditions"
            value={form.medicalConditions}
            onChange={(e) => setForm((f) => ({ ...f, medicalConditions: e.target.value }))}
          />
        </div>
        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor="doctor-bio">Professional bio</Label>
          <Textarea
            id="doctor-bio"
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
          />
        </div>
        {formError ? (
          <div className="sm:col-span-2">
            <FormAlert
              title="Unable to save clinical profile"
              message={formError}
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) =>
                setForm((f) => ({ ...f, isAvailable: e.target.checked }))
              }
              className="size-4 accent-brand-700"
            />
            Available for bookings
          </label>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Stethoscope className="size-4" aria-hidden="true" />
            )}
            {isSaving ? "Saving..." : doctor ? "Save clinical profile" : "Create clinical profile"}
          </Button>
        </div>
      </form>
      )}
    </section>
  );
}
