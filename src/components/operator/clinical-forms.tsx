"use client";

import { useRef, useState, type FormEvent } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { consultationsService } from "@/lib/api/services/consultations.service";
import { prescriptionsService } from "@/lib/api/services/prescriptions.service";

interface ClinicalFormProps {
  appointmentId: string;
  onCreated: (message: string) => Promise<void> | void;
}

export function ConsultationNoteForm({
  appointmentId,
  onCreated,
}: ClinicalFormProps) {
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const diagnosisValue = diagnosis.trim();
    const notesValue = notes.trim();
    const complaintValue = chiefComplaint.trim();

    if (diagnosisValue.length < 2) {
      setError("Diagnosis must be at least 2 characters.");
      return;
    }
    if (notesValue.length < 2) {
      setError("Consultation notes must be at least 2 characters.");
      return;
    }
    if (complaintValue.length > 1000) {
      setError("Chief complaint must be 1000 characters or fewer.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = await consultationsService.create({
        appointmentId,
        chiefComplaint: complaintValue || undefined,
        diagnosis: diagnosisValue,
        notes: notesValue,
        followUpDate: followUpDate.trim() || undefined,
      });

      if (!result.success) {
        setError(
          result.error.message ||
            "Unable to save this consultation note. Please try again."
        );
        return;
      }

      setChiefComplaint("");
      setDiagnosis("");
      setNotes("");
      setFollowUpDate("");
      await onCreated("Consultation note created successfully.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save this consultation note."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="operator-consultation-complaint">
          Chief complaint / symptoms (optional)
        </Label>
        <Textarea
          id="operator-consultation-complaint"
          name="chiefComplaint"
          rows={2}
          maxLength={1000}
          placeholder="Summarize what the patient reported."
          value={chiefComplaint}
          onChange={(event) => setChiefComplaint(event.target.value)}
          disabled={isSubmitting}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="operator-consultation-diagnosis">Diagnosis</Label>
        <Input
          id="operator-consultation-diagnosis"
          name="diagnosis"
          required
          minLength={2}
          maxLength={2000}
          placeholder="Enter the clinical diagnosis"
          value={diagnosis}
          onChange={(event) => setDiagnosis(event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(error) || undefined}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="operator-consultation-notes">
          Consultation notes
        </Label>
        <Textarea
          id="operator-consultation-notes"
          name="notes"
          required
          rows={4}
          minLength={2}
          maxLength={5000}
          placeholder="Document findings, advice, and care plan."
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(error) || undefined}
        />
      </div>

      <div className="grid gap-2 sm:max-w-56">
        <Label htmlFor="operator-consultation-follow-up">
          Follow-up date (optional)
        </Label>
        <Input
          id="operator-consultation-follow-up"
          name="followUpDate"
          type="date"
          value={followUpDate}
          onChange={(event) => setFollowUpDate(event.target.value)}
          disabled={isSubmitting}
        />
      </div>

      {error ? (
        <FormAlert title="Unable to save consultation note" message={error} />
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          {isSubmitting ? "Saving note..." : "Save consultation note"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Saved directly to WeCare-Server for this appointment.
        </p>
      </div>
    </form>
  );
}

interface MedicationDraft {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

function createMedicationDraft(id: string): MedicationDraft {
  return {
    id,
    name: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
  };
}

export function PrescriptionForm({
  appointmentId,
  onCreated,
}: ClinicalFormProps) {
  const nextRowId = useRef(2);
  const [medications, setMedications] = useState<MedicationDraft[]>([
    createMedicationDraft("med-1"),
  ]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateMedication(
    index: number,
    field: Exclude<keyof MedicationDraft, "id">,
    value: string
  ) {
    setMedications((previous) =>
      previous.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row
      )
    );
  }

  function addMedication() {
    const id = `med-${nextRowId.current}`;
    nextRowId.current += 1;
    setMedications((previous) => [...previous, createMedicationDraft(id)]);
  }

  function removeMedication(index: number) {
    setMedications((previous) =>
      previous.length > 1
        ? previous.filter((_, rowIndex) => rowIndex !== index)
        : previous
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const trimmedNotes = notes.trim();
    if (trimmedNotes.length > 2000) {
      setError("Prescription notes must be 2000 characters or fewer.");
      return;
    }

    const prepared: {
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions?: string | null;
    }[] = [];

    for (let index = 0; index < medications.length; index += 1) {
      const row = medications[index];
      const name = row.name.trim();
      const dosage = row.dosage.trim();
      const frequency = row.frequency.trim();
      const duration = row.duration.trim();

      if (!name || !dosage || !frequency || !duration) {
        setError(
          `Complete medication ${index + 1}: name, dosage, frequency, and duration are required.`
        );
        return;
      }

      if (name.length > 150 || dosage.length > 100) {
        setError(`Medication ${index + 1} has a field that is too long.`);
        return;
      }
      if (frequency.length > 100 || duration.length > 100) {
        setError(`Medication ${index + 1} has a field that is too long.`);
        return;
      }
      if (row.instructions.trim().length > 300) {
        setError(
          `Medication ${index + 1} instructions must be 300 characters or fewer.`
        );
        return;
      }

      prepared.push({
        name,
        dosage,
        frequency,
        duration,
        instructions: row.instructions.trim() || undefined,
      });
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = await prescriptionsService.create({
        appointmentId,
        medications: prepared,
        notes: trimmedNotes || undefined,
      });

      if (!result.success) {
        setError(
          result.error.message ||
            "Unable to save this prescription. Please try again."
        );
        return;
      }

      setMedications([createMedicationDraft("med-1")]);
      nextRowId.current = 2;
      setNotes("");
      await onCreated("Prescription created successfully.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save this prescription."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Medications</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Add each prescribed medication with dose and instructions.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addMedication}
          disabled={isSubmitting}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add medication
        </Button>
      </div>

      <div className="grid gap-3">
        {medications.map((row, index) => (
          <fieldset
            key={row.id}
            className="grid gap-3 rounded-panel border border-border bg-card p-3.5"
          >
            <div className="flex items-center justify-between gap-3">
              <legend className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Medication {index + 1}
              </legend>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove medication ${index + 1}`}
                onClick={() => removeMedication(index)}
                disabled={isSubmitting || medications.length === 1}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor={`operator-med-name-${row.id}`}>
                  Medication name
                </Label>
                <Input
                  id={`operator-med-name-${row.id}`}
                  required
                  maxLength={150}
                  placeholder="e.g. Amoxicillin"
                  value={row.name}
                  onChange={(event) =>
                    updateMedication(index, "name", event.target.value)
                  }
                  disabled={isSubmitting}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`operator-med-dosage-${row.id}`}>Dosage</Label>
                <Input
                  id={`operator-med-dosage-${row.id}`}
                  required
                  maxLength={100}
                  placeholder="e.g. 500 mg"
                  value={row.dosage}
                  onChange={(event) =>
                    updateMedication(index, "dosage", event.target.value)
                  }
                  disabled={isSubmitting}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`operator-med-frequency-${row.id}`}>
                  Frequency
                </Label>
                <Input
                  id={`operator-med-frequency-${row.id}`}
                  required
                  maxLength={100}
                  placeholder="e.g. Twice daily"
                  value={row.frequency}
                  onChange={(event) =>
                    updateMedication(index, "frequency", event.target.value)
                  }
                  disabled={isSubmitting}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`operator-med-duration-${row.id}`}>
                  Duration
                </Label>
                <Input
                  id={`operator-med-duration-${row.id}`}
                  required
                  maxLength={100}
                  placeholder="e.g. 7 days"
                  value={row.duration}
                  onChange={(event) =>
                    updateMedication(index, "duration", event.target.value)
                  }
                  disabled={isSubmitting}
                />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor={`operator-med-instructions-${row.id}`}>
                  Instructions (optional)
                </Label>
                <Input
                  id={`operator-med-instructions-${row.id}`}
                  maxLength={300}
                  placeholder="e.g. Take after meals"
                  value={row.instructions}
                  onChange={(event) =>
                    updateMedication(index, "instructions", event.target.value)
                  }
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </fieldset>
        ))}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="operator-prescription-notes">
          Prescription notes (optional)
        </Label>
        <Textarea
          id="operator-prescription-notes"
          name="notes"
          rows={3}
          maxLength={2000}
          placeholder="Add context for the patient or pharmacy."
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          disabled={isSubmitting}
        />
      </div>

      {error ? (
        <FormAlert title="Unable to save prescription" message={error} />
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          {isSubmitting ? "Saving prescription..." : "Save prescription"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Saved directly to WeCare-Server for this appointment.
        </p>
      </div>
    </form>
  );
}
