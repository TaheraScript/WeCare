import type {
  Appointment,
  AppointmentSlot,
  PatientHistoryResponse,
  PatientSummary,
} from "@/lib/api/models";
import { appointmentsService } from "@/lib/api/services/appointments.service";
import { patientHistoryService } from "@/lib/api/services/patient-history.service";
import { slotsService } from "@/lib/api/services/slots.service";
import type { ApiResult } from "@/lib/api/types";

export type PatientHistory = Omit<PatientHistoryResponse, "success">;

export interface OperatorQueueEntry {
  appointment: Appointment;
  slot: AppointmentSlot | null;
  patient: PatientSummary | null;
  history: PatientHistory | null;
  historyError: string | null;
}

export async function loadOperatorQueue(): Promise<
  ApiResult<OperatorQueueEntry[]>
> {
  const result = await appointmentsService.queue();

  if (!result.success) {
    return result;
  }

  const uniqueSlotIds = [
    ...new Set(
      result.data
        .map((appointment) => appointment.slot)
        .filter((id): id is string => Boolean(id))
    ),
  ];
  const uniquePatientIds = [
    ...new Set(
      result.data
        .map((appointment) => appointment.patient)
        .filter((id): id is string => Boolean(id))
    ),
  ];

  const [slotResults, historyResults] = await Promise.all([
    Promise.all(uniqueSlotIds.map((slotId) => slotsService.getById(slotId))),
    Promise.all(
      uniquePatientIds.map((patientId) =>
        patientHistoryService.getByPatientId(patientId)
      )
    ),
  ]);

  const slots = new Map<string, AppointmentSlot>();
  for (const slotResult of slotResults) {
    if (slotResult.success) {
      slots.set(slotResult.data.id, slotResult.data);
    }
  }

  const histories = new Map<string, PatientHistory>();
  const historyErrors = new Map<string, string>();
  historyResults.forEach((historyResult, index) => {
    const patientId = uniquePatientIds[index];
    if (historyResult.success) {
      histories.set(patientId, historyResult.data);
      histories.set(historyResult.data.patient.id, historyResult.data);
    } else {
      historyErrors.set(
        patientId,
        historyResult.error.message ||
          "Unable to load patient history from WeCare-Server."
      );
    }
  });

  return {
    ...result,
    data: result.data.map((appointment) => {
      const history = histories.get(appointment.patient) ?? null;

      return {
        appointment,
        slot: slots.get(appointment.slot) ?? null,
        patient: history?.patient ?? null,
        history,
        historyError: historyErrors.get(appointment.patient) ?? null,
      };
    }),
  };
}

export function loadOperatorSlots(): Promise<ApiResult<AppointmentSlot[]>> {
  return slotsService.listMine();
}
