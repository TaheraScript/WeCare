import type {
  AdminTransaction,
  Doctor,
  PaymentMethod,
  PaymentStatus,
  Profile,
  UserRole,
} from "@/lib/api/models";
import { adminService } from "@/lib/api/services/admin.service";
import type { ApiResult } from "@/lib/api/types";

export type ApplicationStatusFilter =
  | "all"
  | "pending"
  | "verified"
  | "rejected";

export interface AdminUserFilters {
  search?: string;
  role?: UserRole | "all";
  status?: "all" | "active" | "suspended";
}

export interface AdminTransactionFilters {
  status?: PaymentStatus | "all";
  method?: PaymentMethod | "all";
}

export function loadAdminApplications(): Promise<ApiResult<Doctor[]>> {
  return adminService.listApplications();
}

export function loadAdminUsers(
  filters: AdminUserFilters
): Promise<ApiResult<Profile[]>> {
  return adminService.listUsers({
    search: filters.search?.trim() || undefined,
    role:
      filters.role && filters.role !== "all" ? filters.role : undefined,
    status:
      filters.status && filters.status !== "all"
        ? filters.status
        : undefined,
  });
}

export function loadAdminTransactions(
  filters: AdminTransactionFilters
): Promise<ApiResult<AdminTransaction[]>> {
  return adminService.listTransactions({
    status:
      filters.status && filters.status !== "all"
        ? filters.status
        : undefined,
    method:
      filters.method && filters.method !== "all"
        ? filters.method
        : undefined,
  });
}
