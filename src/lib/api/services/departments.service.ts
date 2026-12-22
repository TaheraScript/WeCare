import { apiClient } from "../client";
import type {
  Department,
  DepartmentCreateInput,
  DepartmentResponse,
  DepartmentsResponse,
  DepartmentUpdateInput,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export const departmentsService = {
  list(options?: ApiServiceOptions): Promise<ApiResult<Department[]>> {
    return mapApiResult(
      apiClient.get<DepartmentsResponse>("/v1/departments", {
        auth: false,
        ...options,
      }),
      (response) => response.departments
    );
  },

  getById(
    departmentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department>> {
    return mapApiResult(
      apiClient.get<DepartmentResponse>(
        `/v1/departments/${encodeURIComponent(departmentId)}`,
        { auth: false, ...options }
      ),
      (response) => response.department
    );
  },

  create(
    input: DepartmentCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department>> {
    return mapApiResult(
      apiClient.post<DepartmentResponse>(
        "/v1/departments",
        input,
        options
      ),
      (response) => response.department
    );
  },

  update(
    departmentId: string,
    input: DepartmentUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department>> {
    return mapApiResult(
      apiClient.patch<DepartmentResponse>(
        `/v1/departments/${encodeURIComponent(departmentId)}`,
        input,
        options
      ),
      (response) => response.department
    );
  },

  remove(
    departmentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Department>> {
    return mapApiResult(
      apiClient.delete<DepartmentResponse>(
        `/v1/departments/${encodeURIComponent(departmentId)}`,
        options
      ),
      (response) => response.department
    );
  },
};
