import { apiClient } from "../client";
import type {
  AdminAnalytics,
  AdminAnalyticsResponse,
  AdminDoctorApplicationResponse,
  AdminDoctorApplicationsResponse,
  AdminDoctorReviewInput,
  AdminDoctorUpdateInput,
  AdminTransaction,
  AdminTransactionsParams,
  AdminTransactionsResponse,
  AdminUserListParams,
  AdminUserListResponse,
  AdminUserResponse,
  AdminUserRoleInput,
  Department,
  DepartmentCreateInput,
  DepartmentResponse,
  DepartmentsResponse,
  DepartmentUpdateInput,
  Doctor,
  DoctorResponse,
  DoctorsResponse,
  DoctorVerificationInput,
  Profile,
  ProfileImageResponse,
  ProfileImageUploadResult,
  ProfileResponse,
  ProfileUpdateInput,
  Specialty,
  SpecialtyCreateInput,
  SpecialtyResponse,
  SpecialtiesResponse,
  SpecialtyUpdateInput,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

function toImageResult(
  response: ProfileImageResponse
): ProfileImageUploadResult {
  return {
    profile: response.profile,
    profileImageUrl: response.profileImageUrl,
    message: response.message,
  };
}

export const adminService = {
  listAllDepartments(
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department[]>> {
    return mapApiResult(
      apiClient.get<DepartmentsResponse>("/admin/departments", options),
      (response) => response.departments
    );
  },

  listSpecialties(options?: ApiServiceOptions): Promise<ApiResult<Specialty[]>> {
    return mapApiResult(
      apiClient.get<SpecialtiesResponse>("/admin/specialties", options),
      (response) => response.specialties
    );
  },

  createSpecialty(
    input: SpecialtyCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Specialty>> {
    return mapApiResult(
      apiClient.post<SpecialtyResponse>("/admin/specialties", input, options),
      (response) => response.specialty
    );
  },

  updateSpecialty(
    specialtyId: string,
    input: SpecialtyUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Specialty>> {
    return mapApiResult(
      apiClient.patch<SpecialtyResponse>(
        `/admin/specialties/${encodeURIComponent(specialtyId)}`,
        input,
        options
      ),
      (response) => response.specialty
    );
  },

  deleteSpecialty(
    specialtyId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Specialty>> {
    return mapApiResult(
      apiClient.delete<SpecialtyResponse>(
        `/admin/specialties/${encodeURIComponent(specialtyId)}`,
        options
      ),
      (response) => response.specialty
    );
  },

  getAnalytics(options?: ApiServiceOptions): Promise<ApiResult<AdminAnalytics>> {
    return mapApiResult(
      apiClient.get<AdminAnalyticsResponse>("/admin/analytics", options),
      (response) => {
        const fallback = response.analytics ?? {};

        return {
          totalRevenue: Number(
            response.totalRevenue ?? fallback.totalRevenue ?? 0
          ),
          paidTransactions: Number(
            response.paidTransactions ?? fallback.paidTransactions ?? 0
          ),
          totalUsers: Number(response.totalUsers ?? fallback.totalUsers ?? 0),
          activeUsers: Number(response.activeUsers ?? fallback.activeUsers ?? 0),
          suspendedUsers: Number(
            response.suspendedUsers ?? fallback.suspendedUsers ?? 0
          ),
          totalAppointments: Number(
            response.totalAppointments ?? fallback.totalAppointments ?? 0
          ),
          activeAppointments: Number(
            response.activeAppointments ?? fallback.activeAppointments ?? 0
          ),
          completedAppointments: Number(
            response.completedAppointments ??
              fallback.completedAppointments ??
              0
          ),
          cancelledAppointments: Number(
            response.cancelledAppointments ??
              fallback.cancelledAppointments ??
              0
          ),
          topSpecialties:
            response.topSpecialties ?? fallback.topSpecialties ?? [],
          users: response.users ?? fallback.users ?? null,
          generatedAt:
            response.generatedAt ?? fallback.generatedAt ?? new Date().toISOString(),
        };
      }
    );
  },

  listApplications(
    params: { status?: Doctor["verificationStatus"] } = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor[]>> {
    return mapApiResult(
      apiClient.get<AdminDoctorApplicationsResponse>(
        "/admin/doctor-applications",
        {
          ...options,
          query: { status: params.status },
        }
      ),
      (response) => response.applications
    );
  },

  approveApplication(
    doctorId: string,
    input: AdminDoctorReviewInput = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.patch<AdminDoctorApplicationResponse>(
        `/admin/doctors/${encodeURIComponent(doctorId)}/approve`,
        input,
        options
      ),
      (response) => response.doctor
    );
  },

  rejectApplication(
    doctorId: string,
    input: AdminDoctorReviewInput = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.patch<AdminDoctorApplicationResponse>(
        `/admin/doctors/${encodeURIComponent(doctorId)}/reject`,
        input,
        options
      ),
      (response) => response.doctor
    );
  },

  toggleDoctorVerification(
    doctorId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.patch<DoctorResponse>(
        `/admin/doctors/${encodeURIComponent(doctorId)}/toggle-verification`,
        {},
        options
      ),
      (response) => response.doctor
    );
  },

  listUsers(
    params: AdminUserListParams = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<Profile[]>> {
    return mapApiResult(
      apiClient.get<AdminUserListResponse>("/admin/users", {
        ...options,
        query: {
          search: params.search,
          role: params.role,
          status: params.status,
        },
      }),
      (response) => response.users
    );
  },

  updateUserRole(
    userId: string,
    input: AdminUserRoleInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Profile>> {
    return mapApiResult(
      apiClient.patch<AdminUserResponse>(
        `/admin/users/${encodeURIComponent(userId)}/role`,
        input,
        options
      ),
      (response) => response.user
    );
  },

  suspendUser(
    userId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Profile>> {
    return mapApiResult(
      apiClient.patch<AdminUserResponse>(
        `/admin/users/${encodeURIComponent(userId)}/suspend`,
        {},
        options
      ),
      (response) => response.user
    );
  },

  reactivateUser(
    userId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Profile>> {
    return mapApiResult(
      apiClient.patch<AdminUserResponse>(
        `/admin/users/${encodeURIComponent(userId)}/reactivate`,
        {},
        options
      ),
      (response) => response.user
    );
  },

  listTransactions(
    params: AdminTransactionsParams = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<AdminTransaction[]>> {
    return mapApiResult(
      apiClient.get<AdminTransactionsResponse>("/admin/transactions", {
        ...options,
        query: {
          status: params.status,
          method: params.method,
          appointment: params.appointmentId,
          patient: params.patientId,
          transactionId: params.transactionId,
          from: params.from,
          to: params.to,
          limit: params.limit,
        },
      }),
      (response) => response.transactions
    );
  },

  createDepartment(
    input: DepartmentCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department>> {
    return mapApiResult(
      apiClient.post<DepartmentResponse>(
        "/admin/departments",
        input,
        options
      ),
      (response) => response.department
    );
  },

  updateDepartment(
    departmentId: string,
    input: DepartmentUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department>> {
    return mapApiResult(
      apiClient.patch<DepartmentResponse>(
        `/admin/departments/${encodeURIComponent(departmentId)}`,
        input,
        options
      ),
      (response) => response.department
    );
  },

  deleteDepartment(
    departmentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department>> {
    return mapApiResult(
      apiClient.delete<DepartmentResponse>(
        `/admin/departments/${encodeURIComponent(departmentId)}`,
        options
      ),
      (response) => response.department
    );
  },

  listDoctors(options?: ApiServiceOptions): Promise<ApiResult<Doctor[]>> {
    return mapApiResult(
      apiClient.get<DoctorsResponse>("/admin/doctors", options),
      (response) => response.doctors
    );
  },

  updateDoctor(
    doctorId: string,
    input: AdminDoctorUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.patch<DoctorResponse>(
        `/admin/doctors/${encodeURIComponent(doctorId)}`,
        input,
        options
      ),
      (response) => response.doctor
    );
  },

  verifyDoctor(
    doctorId: string,
    input: DoctorVerificationInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.patch<DoctorResponse>(
        `/admin/doctors/${encodeURIComponent(doctorId)}/verify`,
        input,
        options
      ),
      (response) => response.doctor
    );
  },

  getUserProfile(
    userId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Profile>> {
    return mapApiResult(
      apiClient.get<ProfileResponse>(
        `/admin/users/${encodeURIComponent(userId)}/profile`,
        options
      ),
      (response) => response.profile
    );
  },

  updateUserProfile(
    userId: string,
    input: ProfileUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Profile>> {
    return mapApiResult(
      apiClient.patch<ProfileResponse>(
        `/admin/users/${encodeURIComponent(userId)}/profile`,
        input,
        options
      ),
      (response) => response.profile
    );
  },

  uploadUserImage(
    userId: string,
    image: File | Blob,
    options?: ApiServiceOptions
  ): Promise<ApiResult<ProfileImageUploadResult>> {
    const body = new FormData();
    body.append("image", image);

    return mapApiResult(
      apiClient.post<ProfileImageResponse>(
        `/admin/users/${encodeURIComponent(userId)}/image`,
        body,
        options
      ),
      toImageResult
    );
  },
};
