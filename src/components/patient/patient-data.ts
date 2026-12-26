import type {
  Appointment,
  AppointmentSlot,
  ConsultationNote,
  Doctor,
  Payment,
  Prescription,
} from "@/lib/api/models";
import { appointmentsService } from "@/lib/api/services/appointments.service";
import { consultationsService } from "@/lib/api/services/consultations.service";
import { doctorsService } from "@/lib/api/services/doctors.service";
import { paymentsService } from "@/lib/api/services/payments.service";
import { prescriptionsService } from "@/lib/api/services/prescriptions.service";
import { slotsService } from "@/lib/api/services/slots.service";
import type { ApiResult } from "@/lib/api/types";

export interface EnrichedAppointment {
  appointment: Appointment;
  doctor: Doctor | null;
  slot: AppointmentSlot | null;
  payment: Payment | null;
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

  results.forEach((result, index) => {
    if (result.success) {
      doctors.set(uniqueIds[index], result.data);
      doctors.set(result.data.id, result.data);
    }
  });

  return doctors;
}

export async function loadPatientAppointments(): Promise<
  ApiResult<EnrichedAppointment[]>
> {
  const result = await appointmentsService.list();

  if (!result.success) {
    return result;
  }

  const appointmentIds = new Set(
    result.data.map((appointment) => appointment._id)
  );
  const uniqueSlotIds = [
    ...new Set(
      result.data
        .map((appointment) => appointment.slot)
        .filter((id): id is string => Boolean(id))
    ),
  ];
  const [doctors, slotResults, paymentsResult] = await Promise.all([
    fetchDoctorsById(result.data.map((appointment) => appointment.doctor)),
    Promise.all(uniqueSlotIds.map((slotId) => slotsService.getById(slotId))),
    paymentsService.listMine(),
  ]);
  const slots = new Map<string, AppointmentSlot>();
  slotResults.forEach((slotResult, index) => {
    if (slotResult.success) {
      slots.set(uniqueSlotIds[index], slotResult.data);
      slots.set(slotResult.data.id, slotResult.data);
    }
  });

  const payments = new Map<string, Payment>();
  if (paymentsResult.success) {
    for (const payment of paymentsResult.data) {
      const paymentAppointmentId =
        payment.appointmentId ?? payment.appointment;
      if (paymentAppointmentId && appointmentIds.has(paymentAppointmentId)) {
        payments.set(paymentAppointmentId, payment);
      }
    }
  }

  return {
    ...result,
    data: result.data.map((appointment) => ({
      appointment,
      doctor: doctors.get(appointment.doctor) ?? null,
      slot: slots.get(appointment.slot) ?? null,
      payment: payments.get(appointment._id) ?? null,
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
