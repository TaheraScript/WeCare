import type {
  Appointment,
  AppointmentSlot,
  ConsultationNote,
  Doctor,
  Prescription,
} from "@/lib/api/models";
import { appointmentsService } from "@/lib/api/services/appointments.service";
import { consultationsService } from "@/lib/api/services/consultations.service";
import { doctorsService } from "@/lib/api/services/doctors.service";
import { prescriptionsService } from "@/lib/api/services/prescriptions.service";
import { slotsService } from "@/lib/api/services/slots.service";
import type { ApiResult } from "@/lib/api/types";

export interface EnrichedAppointment {
  appointment: Appointment;
  doctor: Doctor | null;
  slot: AppointmentSlot | null;
}

export interface EnrichedPrescription {
  prescription: Prescription;
  doctor: Doctor | null;
}

export interface EnrichedConsultation {
  consultation: ConsultationNote;
  doctor: Doctor | null;
}

async function fetchDoctorsById(
  ids: (string | null | undefined)[]
): Promise<Map<string, Doctor>> {
  const uniqueIds = [
    ...new Set(ids.filter((id): id is string => Boolean(id))),
  ];
  const results = await Promise.all(
    uniqueIds.map((id) => doctorsService.getById(id))
  );
  const doctors = new Map<string, Doctor>();

  for (const result of results) {
    if (result.success) {
      doctors.set(result.data.id, result.data);
    }
  }

  return doctors;
}

export async function loadPatientAppointments(): Promise<
  ApiResult<EnrichedAppointment[]>
> {
  const result = await appointmentsService.list();

  if (!result.success) {
    return result;
  }

  const doctors = await fetchDoctorsById(
    result.data.map((appointment) => appointment.doctor)
  );
  const uniqueSlotIds = [
    ...new Set(
      result.data
        .map((appointment) => appointment.slot)
        .filter((id): id is string => Boolean(id))
    ),
  ];
  const slotResults = await Promise.all(
    uniqueSlotIds.map((slotId) => slotsService.getById(slotId))
  );
  const slots = new Map<string, AppointmentSlot>();

  for (const slotResult of slotResults) {
    if (slotResult.success) {
      slots.set(slotResult.data.id, slotResult.data);
    }
  }

  return {
    ...result,
    data: result.data.map((appointment) => ({
      appointment,
      doctor: doctors.get(appointment.doctor) ?? null,
      slot: slots.get(appointment.slot) ?? null,
    })),
  };
}

export async function loadPatientPrescriptions(): Promise<
  ApiResult<EnrichedPrescription[]>
> {
  const result = await prescriptionsService.list();

  if (!result.success) {
    return result;
  }

  const doctors = await fetchDoctorsById(
    result.data.map((prescription) => prescription.doctor)
  );

  return {
    ...result,
    data: result.data.map((prescription) => ({
      prescription,
      doctor: prescription.doctor
        ? doctors.get(prescription.doctor) ?? null
        : null,
    })),
  };
}

export async function loadPatientConsultations(): Promise<
  ApiResult<EnrichedConsultation[]>
> {
  const result = await consultationsService.list();

  if (!result.success) {
    return result;
  }

  const doctors = await fetchDoctorsById(
    result.data.map((consultation) => consultation.doctor)
  );

  return {
    ...result,
    data: result.data.map((consultation) => ({
      consultation,
      doctor: consultation.doctor
        ? doctors.get(consultation.doctor) ?? null
        : null,
    })),
  };
}
