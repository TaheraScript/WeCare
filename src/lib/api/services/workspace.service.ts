import { apiClient } from "../client";
import type {
  Appointment,
  AppointmentSlot,
  Department,
  Doctor,
  Specialty,
  SupportTicket,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export interface OperatorAnalytics {
  totalRevenue: number;
  paidTransactions: number;
  totalAppointments: number;
  averageRating: number;
  monthlyAppointmentVolume: Array<{
    monthKey?: string;
    totalAppointments?: number;
    completed?: number;
    cancelled?: number;
  }>;
  doctor?: { id: string; name: string | null; specialization: string | null };
}

export interface AdminAnalytics {
  totalRevenue: number;
  paidTransactions: number;
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  totalAppointments: number;
  activeAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  topSpecialties: Array<{
    specialty: string;
    appointmentCount: number;
    doctorCount: number;
  }>;
}

export interface AdminUser {
  id: string;
  name: string | null;
  email: string | null;
  role: "patient" | "operator" | "admin";
  isActive: boolean;
  phone?: string | null;
  createdAt: string | null;
}

export interface AuditTransaction {
  id: string;
  appointmentId: string | null;
  patientId: string | null;
  doctorId: string | null;
  amount: number;
  currency: string;
  method: string | null;
  status: string;
  transactionId: string | null;
  paidAt: string | null;
  createdAt: string | null;
  patient?: { id?: string; name?: string | null; email?: string | null } | null;
  doctor?: { id?: string; specialization?: string | null } | null;
}

export interface SavedSpecialist {
  id: string;
  doctorId: string | null;
  doctor: Doctor | null;
  savedAt: string | null;
}

export interface PatientHistory {
  patient: {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
    gender: string | null;
    dateOfBirth: string | null;
    address: string | null;
  };
  appointments: Appointment[];
  consultationNotes: Array<{
    id: string;
    diagnosis: string | null;
    notes: string | null;
    chiefComplaint: string | null;
  }>;
  prescriptions: Array<{
    id: string;
    medications: Array<{ name: string | null; dosage: string | null }>;
  }>;
  symptomLogs: Array<{
    symptoms: string;
    source: string;
    diagnosis?: string | null;
    createdAt: string | null;
  }>;
}

export interface AiAssistantResult {
  summary: string;
  guidance: string[];
  recommendedDepartment: string | null;
  recommendedSpecialist: string | null;
  urgency: "emergency" | "urgent" | "routine" | "self_care";
  redFlags: string[];
  disclaimer: string;
  isMedicalDiagnosis: boolean;
}

export interface CheckoutResult {
  checkoutUrl: string;
  sessionId: string | null;
  message?: string;
}

export const workspaceService = {
  mySlots(options?: ApiServiceOptions): Promise<ApiResult<AppointmentSlot[]>> {
    return mapApiResult(
      apiClient.get<{ slots: AppointmentSlot[] }>("/slots/me", options),
      (response) => response.slots
    );
  },

  operatorAnalytics(
    options?: ApiServiceOptions
  ): Promise<ApiResult<OperatorAnalytics>> {
    return mapApiResult(
      apiClient.get<OperatorAnalytics>("/analytics/operator", options),
      (response) => response
    );
  },

  queue(
    status?: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment[]>> {
    return mapApiResult(
      apiClient.get<{ appointments: Appointment[] }>("/appointments/queue", {
        ...options,
        query: { status },
      }),
      (response) => response.appointments
    );
  },

  updateAppointmentStatus(
    appointmentId: string,
    status: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment>> {
    return mapApiResult(
      apiClient.patch<{ appointment: Appointment }>(
        `/appointments/${encodeURIComponent(appointmentId)}/status`,
        { status },
        options
      ),
      (response) => response.appointment
    );
  },

  createCheckout(
    appointmentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<CheckoutResult>> {
    return mapApiResult(
      apiClient.post<{
        checkoutUrl?: string;
        url?: string;
        sessionId?: string | null;
        message?: string;
      }>("/v1/payments/create-checkout-session", { appointmentId }, options),
      (response) => ({
        checkoutUrl: response.checkoutUrl ?? response.url ?? "",
        sessionId: response.sessionId ?? null,
        message: response.message,
      })
    );
  },

  patientHistory(
    patientId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<PatientHistory>> {
    return mapApiResult(
      apiClient.get<PatientHistory>(
        `/v1/patients/${encodeURIComponent(patientId)}/history`,
        options
      ),
      (response) => response
    );
  },

  createConsultation(
    input: {
      appointmentId: string;
      chiefComplaint?: string;
      diagnosis: string;
      notes: string;
      followUpDate?: string;
    },
    options?: ApiServiceOptions
  ): Promise<ApiResult<unknown>> {
    return mapApiResult(
      apiClient.post("/v1/consultations", input, options),
      (response) => response
    );
  },

  listConsultations(
    appointmentId?: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<unknown[]>> {
    return mapApiResult(
      apiClient.get<{ consultations: unknown[] }>("/v1/consultations", {
        ...options,
        query: { appointment: appointmentId },
      }),
      (response) => response.consultations
    );
  },

  downloadConsultation(
    consultationId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<string>> {
    return mapApiResult(
      apiClient.get<string>(
        `/v1/consultations/${encodeURIComponent(consultationId)}/download`,
        { ...options, query: { format: "txt" } }
      ),
      (response) => String(response ?? "")
    );
  },

  createPrescription(
    input: {
      appointmentId: string;
      medications: Array<{
        name: string;
        dosage: string;
        frequency: string;
        duration: string;
        instructions?: string;
      }>;
      notes?: string;
    },
    options?: ApiServiceOptions
  ): Promise<ApiResult<unknown>> {
    return mapApiResult(
      apiClient.post("/v1/prescriptions", input, options),
      (response) => response
    );
  },

  aiAssistant(
    message: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<AiAssistantResult>> {
    return mapApiResult(
      apiClient.post<AiAssistantResult & { reply?: string }>(
        "/v1/ai/health-assistant",
        { message },
        { auth: false, ...options }
      ),
      (response) => ({
        ...response,
        summary: response.summary ?? response.reply ?? "",
        guidance: Array.isArray(response.guidance) ? response.guidance : [],
        redFlags: Array.isArray(response.redFlags) ? response.redFlags : [],
      })
    );
  },

  listSaved(options?: ApiServiceOptions): Promise<ApiResult<SavedSpecialist[]>> {
    return mapApiResult(
      apiClient.get<{ savedSpecialists: SavedSpecialist[] }>(
        "/v1/saved-specialists",
        options
      ),
      (response) => response.savedSpecialists
    );
  },

  saveSpecialist(
    doctorId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<SavedSpecialist>> {
    return mapApiResult(
      apiClient.post<{ savedSpecialist: SavedSpecialist }>(
        "/v1/saved-specialists",
        { doctorId },
        options
      ),
      (response) => response.savedSpecialist
    );
  },

  removeSaved(
    doctorId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<unknown>> {
    return mapApiResult(
      apiClient.delete(
        `/v1/saved-specialists/doctor/${encodeURIComponent(doctorId)}`,
        options
      ),
      (response) => response
    );
  },

  adminApplications(
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor[]>> {
    return mapApiResult(
      apiClient.get<{ applications: Doctor[] }>(
        "/admin/doctor-applications",
        options
      ),
      (response) => response.applications
    );
  },

  adminUsers(options?: ApiServiceOptions): Promise<ApiResult<AdminUser[]>> {
    return mapApiResult(
      apiClient.get<{ users: AdminUser[] }>("/admin/users", options),
      (response) => response.users
    );
  },

  adminSetRole(
    userId: string,
    role: AdminUser["role"],
    options?: ApiServiceOptions
  ): Promise<ApiResult<AdminUser>> {
    return mapApiResult(
      apiClient.patch<{ user: AdminUser }>(
        `/admin/users/${encodeURIComponent(userId)}/role`,
        { role },
        options
      ),
      (response) => response.user
    );
  },

  adminSuspend(
    userId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<AdminUser>> {
    return mapApiResult(
      apiClient.patch<{ user: AdminUser }>(
        `/admin/users/${encodeURIComponent(userId)}/suspend`,
        {},
        options
      ),
      (response) => response.user
    );
  },

  adminReactivate(
    userId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<AdminUser>> {
    return mapApiResult(
      apiClient.patch<{ user: AdminUser }>(
        `/admin/users/${encodeURIComponent(userId)}/reactivate`,
        {},
        options
      ),
      (response) => response.user
    );
  },

  adminAnalytics(
    options?: ApiServiceOptions
  ): Promise<ApiResult<AdminAnalytics>> {
    return mapApiResult(
      apiClient.get<AdminAnalytics>("/admin/analytics", options),
      (response) => response
    );
  },

  adminTransactions(
    options?: ApiServiceOptions
  ): Promise<ApiResult<AuditTransaction[]>> {
    return mapApiResult(
      apiClient.get<{ transactions: AuditTransaction[] }>(
        "/admin/transactions",
        options
      ),
      (response) => response.transactions
    );
  },

  adminDepartments(
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department[]>> {
    return mapApiResult(
      apiClient.get<{ departments: Department[] }>("/admin/departments", options),
      (response) => response.departments
    );
  },

  adminCreateDepartment(
    name: string,
    description?: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department>> {
    return mapApiResult(
      apiClient.post<{ department: Department }>(
        "/admin/departments",
        { name, description: description || null },
        options
      ),
      (response) => response.department
    );
  },

  adminDeleteDepartment(
    departmentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<unknown>> {
    return mapApiResult(
      apiClient.delete(`/admin/departments/${encodeURIComponent(departmentId)}`, options),
      (response) => response
    );
  },

  adminSpecialties(
    options?: ApiServiceOptions
  ): Promise<ApiResult<Specialty[]>> {
    return mapApiResult(
      apiClient.get<{ specialties: Specialty[] }>("/admin/specialties", options),
      (response) => response.specialties
    );
  },

  adminCreateSpecialty(
    name: string,
    departmentId: string | null,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Specialty>> {
    return mapApiResult(
      apiClient.post<{ specialty: Specialty }>(
        "/admin/specialties",
        { name, department: departmentId, description: `${name} specialty` },
        options
      ),
      (response) => response.specialty
    );
  },

  adminDeleteSpecialty(
    specialtyId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<unknown>> {
    return mapApiResult(
      apiClient.delete(`/admin/specialties/${encodeURIComponent(specialtyId)}`, options),
      (response) => response
    );
  },

  adminSupportTickets(
    options?: ApiServiceOptions
  ): Promise<ApiResult<SupportTicket[]>> {
    return mapApiResult(
      apiClient.get<{ tickets: SupportTicket[] }>("/admin/support-tickets", options),
      (response) => response.tickets
    );
  },

  adminUpdateSupportTicket(
    ticketId: string,
    updates: { status?: SupportTicket["status"]; adminResponse?: string | null },
    options?: ApiServiceOptions
  ): Promise<ApiResult<SupportTicket>> {
    return mapApiResult(
      apiClient.patch<{ ticket: SupportTicket }>(
        `/admin/support-tickets/${encodeURIComponent(ticketId)}`,
        updates,
        options
      ),
      (response) => response.ticket
    );
  },
};
