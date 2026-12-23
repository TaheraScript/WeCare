"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BadgeCheck, Loader2, Stethoscope } from "lucide-react";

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

  useEffect(() => {
    async function load() {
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
      }
      if (mineResult.success) {
        setDoctor(mineResult.data);
        setForm(formFromDoctor(mineResult.data));
      }
      setIsLoading(false);
    }
    void load();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.department || !form.specialization.trim()) {
      toast.error("Department and specialization are required.");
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
    const result = doctor
      ? await doctorsService.updateMine(payload)
      : await doctorsService.createMine(payload);
    if (result.success) {
      setDoctor(result.data);
      setForm(formFromDoctor(result.data));
      toast.success(doctor ? "Clinical profile updated." : "Clinical profile created.");
    } else {
      toast.error(result.error.message || "Unable to save clinical profile.");
    }
    setIsSaving(false);
  }

  if (isLoading) {
    return (
      <div className="mt-8 grid gap-4">
        <div className="h-64 animate-pulse rounded-panel bg-muted" />
      </div>
    );
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-b border-border pb-8">
        <p className="font-mono text-xs font-medium text-muted-foreground">
          Operator clinical profile
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">
          {doctor ? "Update your professional profile" : "Create your professional profile"}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          Verified profiles appear in the public specialist directory and let
          patients book your consultation slots.
        </p>
        {doctor ? (
          <BadgeCheck className="mt-4 size-5 text-brand-700" aria-hidden="true" />
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-4 rounded-panel border border-border bg-card p-5 sm:grid-cols-2"
      >
        <div className="grid gap-1.5">
          <Label htmlFor="doctor-department">Department</Label>
          <Select
            value={form.department}
            onValueChange={(value) => setForm((f) => ({ ...f, department: value }))}
          >
            <SelectTrigger id="doctor-department">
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
        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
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
    </section>
  );
}
