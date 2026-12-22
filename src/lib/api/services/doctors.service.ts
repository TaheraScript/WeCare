import { apiClient } from "../client";
import type {
  Doctor,
  DoctorListParams,
  DoctorProfileCreateInput,
  DoctorProfileUpdateInput,
  DoctorResponse,
  DoctorsListResponse,
  DoctorsResponse,
  DoctorVerificationInput,
  FeaturedDoctorParams,
  PaginatedDoctors,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

function buildListQuery(params: DoctorListParams) {
  return {
    department: params.department,
    departmentId: params.departmentId,
    specialty: params.specialty,
    specialization: params.specialization,
    condition: params.condition,
    location: params.location,
    search: params.search,
    minFee: params.minFee,
    maxFee: params.maxFee,
    verified: params.verified,
    featured: params.featured,
    available: params.available,
    isAvailable: params.isAvailable,
    sortBy: params.sortBy,
    order: params.order,
    page: params.page,
    limit: params.limit,
  };
}

export const doctorsService = {
  list(
    params: DoctorListParams = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor[]>> {
    return mapApiResult(
      apiClient.get<DoctorsResponse>("/v1/doctors", {
        auth: false,
        ...options,
        query: buildListQuery(params),
      }),
      (response) => response.doctors
    );
  },

  listPaginated(
    params: DoctorListParams = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<PaginatedDoctors>> {
    return mapApiResult(
      apiClient.get<DoctorsListResponse>("/v1/doctors", {
        auth: false,
        ...options,
        query: buildListQuery(params),
      }),
      (response) => ({
        count: response.count,
        page: response.page,
        limit: response.limit,
        total: response.total,
        totalPages: response.totalPages,
        pagination: response.pagination,
        doctors: response.doctors,
      })
    );
  },

  featured(
    params: FeaturedDoctorParams = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor[]>> {
    return mapApiResult(
      apiClient.get<DoctorsResponse>("/v1/doctors/featured", {
        auth: false,
        ...options,
        query: { limit: params.limit },
      }),
      (response) => response.doctors
    );
  },

  getById(
    doctorId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.get<DoctorResponse>(
        `/v1/doctors/${encodeURIComponent(doctorId)}`,
        { auth: false, ...options }
      ),
      (response) => response.doctor
    );
  },

  getMine(options?: ApiServiceOptions): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.get<DoctorResponse>("/v1/doctors/me", options),
      (response) => response.doctor
    );
  },

  createMine(
    input: DoctorProfileCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.post<DoctorResponse>("/v1/doctors/me", input, options),
      (response) => response.doctor
    );
  },

  updateMine(
    input: DoctorProfileUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.patch<DoctorResponse>("/v1/doctors/me", input, options),
      (response) => response.doctor
    );
  },

  upsertMine(
    input: DoctorProfileCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.put<DoctorResponse>("/v1/doctors/me", input, options),
      (response) => response.doctor
    );
  },

  update(
    doctorId: string,
    input: DoctorProfileUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.patch<DoctorResponse>(
        `/v1/doctors/${encodeURIComponent(doctorId)}`,
        input,
        options
      ),
      (response) => response.doctor
    );
  },

  verify(
    doctorId: string,
    input: DoctorVerificationInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Doctor>> {
    return mapApiResult(
      apiClient.patch<DoctorResponse>(
        `/v1/doctors/${encodeURIComponent(doctorId)}/verify`,
        input,
        options
      ),
      (response) => response.doctor
    );
  },
};
