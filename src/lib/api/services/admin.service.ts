import { apiClient } from "../client";
import type {
  AdminDoctorUpdateInput,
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
