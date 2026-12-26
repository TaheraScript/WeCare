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
  | "in_progress"
  | "completed"
  | "cancelled";

export type ConsultationMode = "in_person" | "online";

export type AppointmentAttendance = "pending" | "present" | "absent";

export interface Appointment {
  _id: string;
  patient: string;
  doctor: string;
  department: string;
  slot: string;
  status: AppointmentStatus;
  consultationMode?: ConsultationMode;
  consultationFee?: number;
  reason?: string | null;
  cancellationReason?: string | null;
  rating?: number | null;
  feedback?: string | null;
  reviewedAt?: string | null;
  attendance?: AppointmentAttendance;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentFeedbackInput {
  rating: number;
  feedback?: string;
}

export interface AppointmentAttendanceUpdateInput {
  attendance: AppointmentAttendance;
}

export interface TestimonialPatient {
  id: string;
  name: string;
  image: string | null;
}

export interface Testimonial {
  id: string;
  rating: number;
  feedback: string;
  submittedAt: string | null;
  patient: TestimonialPatient;
  doctor: Doctor | null;
  departmentName: string | null;
}

export interface TestimonialsSummary {
  totalFeedback: number;
  averageRating: number;
  satisfactionRate: number | null;
  totalConsultations: number;
}

export interface TestimonialsResponse {
  success: true;
  count: number;
  testimonials: Testimonial[];
  summary: TestimonialsSummary;
}

export interface AppointmentCreateInput {
  slotId: string;
  reason?: string;
}

export interface AppointmentCancelInput {
  cancellationReason?: string;
}

export interface AppointmentUpdateInput {
  reason?: string;
  cancellationReason?: string;
  status?: AppointmentStatus;
}

export interface AppointmentStatusUpdateInput {
  status: AppointmentStatus;
}

export type SlotStatus = "available" | "booked" | "cancelled" | "blocked";

export interface AppointmentSlot {
  id: string;
  _id?: string;
  doctor: string;
  doctorId?: string | null;
  doctorProfile?: {
    id: string;
    userId: string | null;
    name: string | null;
    image: string | null;
    specialization: string | null;
    specialty: string | null;
    location: string | null;
    consultationFee: number | null;
    verificationStatus: DoctorVerificationStatus | null;
    isVerified: boolean;
  } | null;
  date: string;
  startTime: string;
  endTime: string;
  consultationFee?: number | null;
  consultationMode?: ConsultationMode;
  status: SlotStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SlotCreateInput {
  date: string;
  startTime: string;
  endTime: string;
  consultationFee?: number;
  consultationMode?: ConsultationMode;
  status?: SlotStatus;
}

export interface SlotUpdateInput {
  date?: string;
  startTime?: string;
  endTime?: string;
  consultationFee?: number;
  consultationMode?: ConsultationMode;
  status?: SlotStatus;
}

export interface SlotListParams {
  doctor?: string;
  date?: string;
  status?: SlotStatus;
  consultationMode?: ConsultationMode;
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
    email?: string | null;
    phone?: string | null;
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
  medicalConditions?: string[];
  conditions?: string[];
  licenseNumber?: string | null;
  licenseDocumentUrl?: string | null;
  licenseUrl?: string | null;
  certificateUrl?: string | null;
  verificationNote?: string | null;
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
  licenseNumber?: string | null;
  medicalConditions?: string[];
  conditions?: string[];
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
  licenseNumber?: string | null;
  medicalConditions?: string[];
  conditions?: string[];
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
  condition?: string;
  location?: string;
  search?: string;
  minFee?: number;
  maxFee?: number;
  verified?: boolean;
  featured?: boolean;
  available?: boolean;
  isAvailable?: boolean;
  sortBy?: string;
  order?: "asc" | "desc";
  page?: number;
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

export interface Specialty {
  id: string;
  name: string | null;
  description: string | null;
  department: {
    id: string;
    name: string | null;
  } | null;
  departmentId: string | null;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SpecialtiesResponse {
  success: true;
  count: number;
  specialties: Specialty[];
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
  message?: string;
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

export interface PaginationMeta {
  page: number;
  limit: number;
  skip: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface DoctorsListResponse {
  success: true;
  count: number;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  pagination: PaginationMeta;
  doctors: Doctor[];
}

export interface PaginatedDoctors {
  count: number;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  pagination: PaginationMeta;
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

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "cancelled";

export type PaymentMethod =
  | "card"
  | "cash"
  | "bank_transfer"
  | "mobile_wallet"
  | "other";

export interface PaymentAppointmentDetails {
  id: string | null;
  status: string | null;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  consultationMode: ConsultationMode | null;
  consultationFee: number | null;
  reason: string | null;
  doctor: {
    id: string | null;
    name: string | null;
    specialization: string | null;
    location: string | null;
  } | null;
  department: {
    id: string | null;
    name: string | null;
  } | null;
}

export interface Payment {
  id: string;
  appointment: string | null;
  appointmentId: string | null;
  patient: string | null;
  patientId: string | null;
  doctorId: string | null;
  bookingReference: string | null;
  amount: number;
  currency: string;
  method: PaymentMethod | null;
  status: PaymentStatus;
  transactionReference: string | null;
  transactionId: string | null;
  sessionId: string | null;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  checkoutUrl: string | null;
  paidAt: string | null;
  failedAt: string | null;
  cancelledAt: string | null;
  paymentTimestamp: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  appointmentDetails: PaymentAppointmentDetails | null;
  appointmentDate: string | null;
  startTime: string | null;
  endTime: string | null;
  consultationMode: ConsultationMode | null;
  appointmentStatus: string | null;
  patientDetails: {
    id: string | null;
    name: string | null;
    email: string | null;
    phone: string | null;
  } | null;
  receiptAvailable: boolean;
}

export interface PaymentsResponse {
  success: true;
  count: number;
  payments: Payment[];
  paymentHistory: Payment[];
}

export interface PaymentReceipt {
  receiptNumber: string;
  paymentId: string;
  appointmentId: string | null;
  bookingReference: string | null;
  transactionReference: string | null;
  transactionId: string | null;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  amount: number;
  currency: string;
  method: PaymentMethod | null;
  status: PaymentStatus;
  paidAt: string | null;
  paymentTimestamp: string | null;
  patientId: string | null;
  patient: {
    id: string | null;
    name: string | null;
    email: string | null;
    phone: string | null;
  } | null;
  doctorId: string | null;
  doctor: {
    id: string | null;
    name: string | null;
    specialization: string | null;
    location: string | null;
  } | null;
  department: {
    id: string | null;
    name: string | null;
  } | null;
  appointment: PaymentAppointmentDetails | null;
  appointmentDate: string | null;
  startTime: string | null;
  endTime: string | null;
  consultationMode: ConsultationMode | null;
  issuedAt: string;
}

export interface PaymentReceiptResponse {
  success: true;
  message: string;
  receipt: PaymentReceipt;
  payment: Payment;
}

export interface PaymentCheckoutInput {
  appointmentId: string;
}

export interface PaymentCheckoutResponse {
  success: true;
  message?: string;
  checkoutUrl?: string;
  url?: string;
  sessionId?: string | null;
  bookingReference?: string | null;
  payment: Payment;
}

export interface PaymentCheckoutResult {
  checkoutUrl: string;
  sessionId: string | null;
  bookingReference: string | null;
  payment: Payment;
  message: string;
}

export interface PaymentResponse {
  success: true;
  payment: Payment;
}

export interface PrescriptionMedication {
  name: string | null;
  dosage: string | null;
  frequency: string | null;
  duration: string | null;
  instructions: string | null;
}

export interface Prescription {
  id: string;
  appointment: string | null;
  patient: string | null;
  doctor: string | null;
  medications: PrescriptionMedication[];
  medicines: PrescriptionMedication[];
  notes: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface PrescriptionsResponse {
  success: true;
  count: number;
  prescriptions: Prescription[];
}

export interface ConsultationNote {
  id: string;
  appointment: string | null;
  patient: string | null;
  doctor: string | null;
  chiefComplaint: string | null;
  symptoms: string | null;
  diagnosis: string | null;
  notes: string | null;
  followUpDate: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ConsultationsResponse {
  success: true;
  count: number;
  consultations: ConsultationNote[];
  consultationNotes: ConsultationNote[];
}

export interface ConsultationCreateInput {
  appointmentId: string;
  chiefComplaint?: string | null;
  diagnosis: string;
  notes: string;
  followUpDate?: string | null;
}

export interface ConsultationUpdateInput {
  chiefComplaint?: string | null;
  diagnosis?: string;
  notes?: string;
  followUpDate?: string | null;
}

export interface ConsultationResponse {
  success: true;
  message?: string;
  consultation: ConsultationNote;
  consultationNote: ConsultationNote;
}

export interface MedicationInput {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string | null;
}

export interface PrescriptionCreateInput {
  appointmentId: string;
  medications: MedicationInput[];
  notes?: string | null;
}

export interface PrescriptionUpdateInput {
  medications?: MedicationInput[];
  notes?: string | null;
}

export interface PrescriptionResponse {
  success: true;
  message?: string;
  prescription: Prescription;
}

export interface PatientSummary {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  gender: Gender | null;
  dateOfBirth: string | null;
  address: string | null;
  image: string | null;
}

export interface SymptomLog {
  appointmentId?: string | null;
  consultationId?: string | null;
  source: "appointment" | "consultation";
  symptoms: string | null;
  status?: AppointmentStatus | string | null;
  diagnosis?: string | null;
  createdAt: string | null;
}

export interface PatientHistoryResponse {
  success: true;
  patient: PatientSummary;
  appointments: Appointment[];
  consultations: ConsultationNote[];
  consultationNotes: ConsultationNote[];
  prescriptions: Prescription[];
  symptomLogs: SymptomLog[];
}

export interface OperatorMonthlyAppointmentVolume {
  year: number;
  month: number;
  monthKey: string;
  totalAppointments: number;
  total?: number;
  pending: number;
  confirmed: number;
  inProgress: number;
  completed: number;
  cancelled: number;
}

export interface OperatorRatingStats {
  doctorId: string;
  averageRating: number;
  ratingCount: number;
}

export interface OperatorAnalytics {
  doctorId: string;
  doctor: {
    id: string;
    name: string | null;
    specialization: string | null;
    location: string | null;
    consultationFee: number | null;
  };
  totalRevenue: number;
  paidTransactions: number;
  totalAppointments: number;
  monthlyAppointmentVolume: OperatorMonthlyAppointmentVolume[];
  ratingsByDoctor: OperatorRatingStats[];
  averageRating: number;
  generatedAt: string;
}

export interface OperatorAnalyticsResponse {
  success: true;
  doctorId: string;
  doctor: OperatorAnalytics["doctor"];
  totalRevenue: number;
  paidTransactions: number;
  totalAppointments: number;
  monthlyAppointmentVolume: OperatorMonthlyAppointmentVolume[];
  monthlyAppointments: OperatorMonthlyAppointmentVolume[];
  ratingsByDoctor: OperatorRatingStats[];
  averageRating: number;
  generatedAt: string;
}

export interface DepartmentResponse {
  success: true;
  message?: string;
  department: Department;
}

export interface SpecialtyCreateInput {
  name: string;
  department?: string | null;
  description?: string | null;
  isActive?: boolean;
}

export interface SpecialtyUpdateInput {
  name?: string;
  department?: string | null;
  description?: string | null;
  isActive?: boolean;
}

export interface SpecialtyResponse {
  success: true;
  message?: string;
  specialty: Specialty;
}

export interface AdminTopSpecialty {
  specialty: string;
  appointmentCount: number;
  doctorCount: number;
}

export interface AdminUserRoleCounts {
  patient: number;
  operator: number;
  admin: number;
}

export interface AdminAnalyticsUsers {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  byRole: AdminUserRoleCounts;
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
  topSpecialties: AdminTopSpecialty[];
  users: AdminAnalyticsUsers | null;
  generatedAt: string;
}

export interface AdminAnalyticsResponse {
  success: true;
  analytics?: Partial<AdminAnalytics>;
  totalRevenue?: number;
  paidTransactions?: number;
  totalUsers?: number;
  activeUsers?: number;
  suspendedUsers?: number;
  totalAppointments?: number;
  activeAppointments?: number;
  completedAppointments?: number;
  cancelledAppointments?: number;
  topSpecialties?: AdminTopSpecialty[];
  users?: AdminAnalyticsUsers | null;
  generatedAt?: string;
}

export interface AdminDoctorApplicationsResponse {
  success: true;
  count: number;
  applications: Doctor[];
  doctors: Doctor[];
}

export interface AdminDoctorApplicationResponse {
  success: true;
  message?: string;
  doctor: Doctor;
  application?: Doctor;
}

export interface AdminDoctorReviewInput {
  verificationNote?: string | null;
  rejectionReason?: string | null;
}

export interface AdminUserListParams {
  search?: string;
  role?: UserRole;
  status?: "active" | "suspended";
}

export interface AdminUserRoleInput {
  role: UserRole;
}

export interface AdminUserListResponse {
  success: true;
  count: number;
  users: Profile[];
}

export interface AdminUserResponse {
  success: true;
  message?: string;
  user: Profile;
}

export interface AdminTransactionParty {
  id: string;
  name?: string | null;
  email?: string | null;
}

export interface AdminTransactionDoctor {
  id: string;
  specialization: string | null;
  location: string | null;
}

export interface AdminTransaction {
  id: string;
  appointmentId: string | null;
  patientId: string | null;
  doctorId: string | null;
  amount: number;
  currency: string;
  method: PaymentMethod | null;
  status: PaymentStatus;
  transactionId: string | null;
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  appointmentStatus: AppointmentStatus | null;
  patient: AdminTransactionParty | null;
  doctor: AdminTransactionDoctor | null;
}

export interface AdminTransactionsParams {
  status?: PaymentStatus;
  method?: PaymentMethod;
  appointmentId?: string;
  patientId?: string;
  transactionId?: string;
  from?: string;
  to?: string;
  limit?: number;
}

export interface AdminTransactionsResponse {
  success: true;
  count: number;
  transactions: AdminTransaction[];
  payments: AdminTransaction[];
}
