export type UserRole = "patient" | "operator" | "admin";

export type Gender = "male" | "female" | "other";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface HealthStatus {
  success: true;
  status: string;
  database: string;
  uptime: number;
  timestamp: string;
}

export interface Profile {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: boolean;
  role: UserRole;
  phone: string | null;
  bio: string | null;
  dateOfBirth: string | null;
  gender: Gender | null;
  address: string | null;
  profileImageUrl: string | null;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ProfileUpdateInput {
  name?: string;
  phone?: string | null;
  bio?: string | null;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  address?: string | null;
  profileImageUrl?: string | null;
  image?: string | null;
}

export interface ProfileImageUploadResult {
  profile: Profile;
  profileImageUrl: string;
  message?: string;
}

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface Appointment {
  _id: string;
  patient: string;
  doctor: string;
  department: string;
  slot: string;
  status: AppointmentStatus;
  reason?: string | null;
  cancellationReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentUpdateInput {
  reason?: string;
  cancellationReason?: string;
  status?: AppointmentStatus;
}

export type SlotStatus = "available" | "booked" | "cancelled" | "blocked";

export interface AppointmentSlot {
  _id: string;
  doctor: string;
  date: string;
  startTime: string;
  endTime: string;
  status: SlotStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SlotCreateInput {
  doctor: string;
  date: string;
  startTime: string;
  endTime: string;
  status?: SlotStatus;
}

export interface SlotUpdateInput {
  doctor?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  status?: SlotStatus;
}

export interface SlotListParams {
  doctor?: string;
  date?: string;
  status?: SlotStatus;
}

export type DoctorVerificationStatus = "pending" | "verified" | "rejected";

export interface Doctor {
  id: string;
  userId: string | null;
  name: string | null;
  image: string | null;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  } | null;
  department: {
    id: string;
    name: string | null;
  } | null;
  departmentId: string | null;
  specialization: string | null;
  specialty: string | null;
  qualification: string | null;
  experienceYears: number;
  experience: number;
  consultationFee: number;
  location: string | null;
  bio: string | null;
  isAvailable: boolean;
  verificationStatus: DoctorVerificationStatus;
  isVerified: boolean;
  isFeatured: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface DoctorProfileCreateInput {
  department: string;
  specialization?: string;
  specialty?: string;
  qualification?: string | null;
  experienceYears?: number;
  experience?: number;
  consultationFee: number;
  location?: string | null;
  bio?: string | null;
  isAvailable?: boolean;
}

export interface DoctorProfileUpdateInput {
  department?: string;
  specialization?: string;
  specialty?: string;
  qualification?: string | null;
  experienceYears?: number;
  experience?: number;
  consultationFee?: number;
  location?: string | null;
  bio?: string | null;
  isAvailable?: boolean;
}

export interface DoctorVerificationInput {
  verificationStatus?: DoctorVerificationStatus;
  isVerified?: boolean;
  isFeatured?: boolean;
}

export interface AdminDoctorUpdateInput extends DoctorProfileUpdateInput {
  verificationStatus?: DoctorVerificationStatus;
  isVerified?: boolean;
  isFeatured?: boolean;
}

export interface DoctorListParams {
  department?: string;
  departmentId?: string;
  specialty?: string;
  specialization?: string;
  location?: string;
  search?: string;
  verified?: boolean;
  featured?: boolean;
  available?: boolean;
  isAvailable?: boolean;
  limit?: number;
}

export interface FeaturedDoctorParams {
  limit?: number;
}

export interface Department {
  id: string;
  name: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface DepartmentCreateInput {
  name: string;
  description?: string | null;
  isActive?: boolean;
}

export interface DepartmentUpdateInput {
  name?: string;
  description?: string | null;
  isActive?: boolean;
}

export type HealthResponse = HealthStatus;

export interface AuthMeResponse {
  success: true;
  user: AuthUser;
}

export interface ProfileResponse {
  success: true;
  message?: string;
  profile: Profile;
}

export interface ProfileImageResponse {
  success: true;
  message?: string;
  profileImageUrl: string;
  profile: Profile;
}

export interface AppointmentsResponse {
  success: true;
  appointments: Appointment[];
}

export interface AppointmentResponse {
  success: true;
  appointment: Appointment;
}

export interface SlotsResponse {
  success: true;
  slots: AppointmentSlot[];
}

export interface SlotResponse {
  success: true;
  slot: AppointmentSlot;
}

export interface DoctorsResponse {
  success: true;
  count: number;
  doctors: Doctor[];
}

export interface DoctorResponse {
  success: true;
  message?: string;
  doctor: Doctor;
}

export interface DepartmentsResponse {
  success: true;
  count: number;
  departments: Department[];
}

export type SupportTicketStatus =
  | "open"
  | "in_progress"
  | "resolved"
  | "closed";

export type SupportTicketPriority = "low" | "medium" | "high";

export interface SupportTicketCreateInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  priority?: SupportTicketPriority;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  name: string | null;
  email: string | null;
  subject: string | null;
  message: string | null;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  adminResponse: string | null;
  response: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SupportTicketResponse {
  success: true;
  message: string;
  ticketId: string;
  ticket: SupportTicket;
}

export interface DepartmentResponse {
  success: true;
  message?: string;
  department: Department;
}
