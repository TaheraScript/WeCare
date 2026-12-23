"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Ban,
  CheckCircle2,
  CircleAlert,
  Loader2,
  RotateCcw,
  Search,
  UserCheck,
  UserCog,
  Users,
} from "lucide-react";

import {
  loadAdminUsers,
  type AdminUserFilters,
} from "@/components/admin/admin-data";
import { useAuth } from "@/components/auth/auth-provider";
import { FormAlert } from "@/components/auth/form-alert";
import { formatPatientDate } from "@/components/patient/patient-format";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApiAction } from "@/hooks/use-api-action";
import type { Profile, UserRole } from "@/lib/api/models";
import { adminService } from "@/lib/api/services/admin.service";
import { cn } from "@/lib/utils";

const roleLabels: Record<UserRole, string> = {
  patient: "Patient",
  operator: "Operator",
  admin: "Admin",
};

const roleStyles: Record<UserRole, string> = {
  patient: "border-border bg-secondary text-secondary-foreground",
  operator: "border-brand-200 bg-brand-50 text-brand-800",
  admin: "border-clay-200 bg-clay-50 text-clay-800",
};

function getInitials(name: string | null | undefined): string {
  const trimmed = name?.trim();
  if (!trimmed) {
    return "WC";
  }

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return trimmed.slice(0, 2).toUpperCase();
}

function isUserRole(value: string): value is UserRole {
  return value === "patient" || value === "operator" || value === "admin";
}

export function AdminUsersSection({
  onChanged,
}: {
  onChanged?: () => void;
}) {
  const { user: currentUser } = useAuth();
  const {
    execute: loadUsers,
    status,
    data: users,
    error,
  } = useApiAction(loadAdminUsers);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "suspended"
  >("all");

  const [busy, setBusy] = useState<{
    userId: string;
    action: "role" | "suspend" | "reactivate";
  } | null>(null);
  const [confirmSuspendId, setConfirmSuspendId] = useState<string | null>(
    null
  );
  const [actionError, setActionError] = useState<{
    userId: string;
    message: string;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const currentFilters: AdminUserFilters = {
    search,
    role: roleFilter,
    status: statusFilter,
  };

  useEffect(() => {
    void loadUsers({
      search,
      role: roleFilter,
      status: statusFilter,
    });
  }, [loadUsers, search, roleFilter, statusFilter]);

  const records = users ?? [];
  const isInitialLoading =
    status === "idle" || (status === "loading" && !users);
  const isRefreshing = status === "loading" && Boolean(users);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmSuspendId(null);
    setActionError(null);
    setSearch(searchInput.trim());
  }

  async function handleRoleChange(profile: Profile, role: string) {
    if (busy || !isUserRole(role) || role === profile.role) {
      return;
    }

    setBusy({ userId: profile.id, action: "role" });
    setActionError(null);
    setNotice(null);
    setConfirmSuspendId(null);

    try {
      const result = await adminService.updateUserRole(profile.id, { role });

      if (!result.success) {
        setActionError({
          userId: profile.id,
          message:
            result.error.message || "Unable to update this user's role.",
        });
        return;
      }

      setNotice(
        `Role updated to ${roleLabels[role]} for ${
          profile.name?.trim() || profile.email?.trim() || "user"
        }.`
      );
      await loadUsers(currentFilters);
      onChanged?.();
    } catch (error) {
      setActionError({
        userId: profile.id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to update this user's role.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleSuspend(profile: Profile) {
    if (busy) {
      return;
    }

    setBusy({ userId: profile.id, action: "suspend" });
    setActionError(null);
    setNotice(null);

    try {
      const result = await adminService.suspendUser(profile.id);

      if (!result.success) {
        setActionError({
          userId: profile.id,
          message:
            result.error.message || "Unable to suspend this user account.",
        });
        return;
      }

      setConfirmSuspendId(null);
      setNotice(
        `Account suspended for ${
          profile.name?.trim() || profile.email?.trim() || "user"
        }.`
      );
      await loadUsers(currentFilters);
      onChanged?.();
    } catch (error) {
      setActionError({
        userId: profile.id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to suspend this user account.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleReactivate(profile: Profile) {
    if (busy) {
      return;
    }

    setBusy({ userId: profile.id, action: "reactivate" });
    setActionError(null);
    setNotice(null);

    try {
      const result = await adminService.reactivateUser(profile.id);

      if (!result.success) {
        setActionError({
          userId: profile.id,
          message:
            result.error.message || "Unable to reactivate this user account.",
        });
        return;
      }

      setNotice(
        `Account reactivated for ${
          profile.name?.trim() || profile.email?.trim() || "user"
        }.`
      );
      await loadUsers(currentFilters);
      onChanged?.();
    } catch (error) {
      setActionError({
        userId: profile.id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to reactivate this user account.",
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section
      aria-labelledby="admin-users-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
            <Users className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="admin-users-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Users &amp; roles
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Manage account roles and suspend or reactivate user access.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void loadUsers(currentFilters);
          }}
          disabled={status === "loading"}
        >
          {isRefreshing ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RotateCcw className="size-4" aria-hidden="true" />
          )}
          {isRefreshing ? "Refreshing..." : "Refresh users"}
        </Button>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_11rem_11rem_auto] xl:items-end"
      >
        <div className="grid gap-2">
          <Label htmlFor="admin-user-search">Search users</Label>
          <Input
            id="admin-user-search"
            type="search"
            placeholder="Name, email, or phone"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="admin-user-role-filter">Role</Label>
          <Select
            value={roleFilter}
            onValueChange={(value) => {
              if (value === "all" || isUserRole(value)) {
                setConfirmSuspendId(null);
                setRoleFilter(value);
              }
            }}
          >
            <SelectTrigger id="admin-user-role-filter" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="patient">Patient</SelectItem>
              <SelectItem value="operator">Operator</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="admin-user-status-filter">Status</Label>
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              if (
                value === "all" ||
                value === "active" ||
                value === "suspended"
              ) {
                setConfirmSuspendId(null);
                setStatusFilter(value);
              }
            }}
          >
            <SelectTrigger id="admin-user-status-filter" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" variant="outline">
          <Search className="size-4" aria-hidden="true" />
          Search
        </Button>
      </form>

      {notice ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2 rounded-panel border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>{notice}</p>
        </div>
      ) : null}

      {error && records.length > 0 ? (
        <div className="mt-5">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>User refresh failed</AlertTitle>
            <AlertDescription>
              {error.message || "Showing the last loaded users."}
            </AlertDescription>
          </Alert>
        </div>
      ) : null}

      {isInitialLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid gap-3"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-panel bg-muted"
            />
          ))}
          <span className="sr-only">Loading users...</span>
        </div>
      ) : error && records.length === 0 ? (
        <div className="mt-5 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load users</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadUsers(currentFilters);
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : records.length === 0 ? (
        <p className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-8 text-sm text-muted-foreground">
          No users match these filters.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-border border-t border-border">
          {records.map((record) => {
            const isSelf = currentUser?.id === record.id;
            const isBusy = busy?.userId === record.id;
            const image = record.profileImageUrl?.trim() || undefined;
            const displayName =
              record.name?.trim() || record.email?.trim() || "WeCare user";

            return (
              <li
                key={record.id}
                className="grid gap-3 py-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar className="size-10 rounded-control border-border">
                    {image ? (
                      <AvatarImage src={image} alt={displayName} />
                    ) : (
                      <AvatarFallback className="rounded-control bg-brand-100 text-xs font-semibold text-brand-800">
                        {getInitials(record.name)}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold tracking-tight">
                        {displayName}
                      </p>
                      {isSelf ? (
                        <Badge variant="secondary">You</Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-sm text-muted-foreground">
                      {record.email || "No email listed"}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                      <span>{record.phone || "No phone"}</span>
                      <span aria-hidden="true">·</span>
                      <span>Joined {formatPatientDate(record.createdAt)}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={roleStyles[record.role]}
                      >
                        <UserCog aria-hidden="true" />
                        {roleLabels[record.role]}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={cn(
                          record.isActive
                            ? "border-brand-200 bg-brand-50 text-brand-800"
                            : "border-destructive/30 bg-destructive/10 text-destructive"
                        )}
                      >
                        {record.isActive ? "Active" : "Suspended"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  <Select
                    value={record.role}
                    onValueChange={(value) => {
                      void handleRoleChange(record, value);
                    }}
                    disabled={Boolean(isBusy)}
                  >
                    <SelectTrigger
                      className="h-10 w-32"
                      aria-label={`Role for ${displayName}`}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="patient">Patient</SelectItem>
                      <SelectItem value="operator">Operator</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>

                  {record.isActive ? (
                    confirmSuspendId === record.id ? (
                      <div className="flex flex-wrap items-center gap-2 rounded-control border border-destructive/25 bg-destructive/5 px-2.5 py-1.5">
                        <span className="text-xs font-medium text-destructive">
                          Suspend account?
                        </span>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            void handleSuspend(record);
                          }}
                          disabled={isBusy}
                        >
                          {busy?.action === "suspend" ? (
                            <Loader2
                              className="size-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Ban className="size-4" aria-hidden="true" />
                          )}
                          {busy?.action === "suspend"
                            ? "Suspending..."
                            : "Confirm"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmSuspendId(null)}
                          disabled={isBusy}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => {
                          setConfirmSuspendId(record.id);
                          setActionError(null);
                          setNotice(null);
                        }}
                        disabled={isBusy || isSelf}
                        title={
                          isSelf
                            ? "You cannot suspend your own account"
                            : undefined
                        }
                      >
                        <Ban className="size-4" aria-hidden="true" />
                        Suspend
                      </Button>
                    )
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        void handleReactivate(record);
                      }}
                      disabled={isBusy}
                    >
                      {isBusy && busy?.action === "reactivate" ? (
                        <Loader2
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <UserCheck className="size-4" aria-hidden="true" />
                      )}
                      {isBusy && busy?.action === "reactivate"
                        ? "Reactivating..."
                        : "Reactivate"}
                    </Button>
                  )}
                </div>

                {actionError?.userId === record.id ? (
                  <div className="lg:col-span-2">
                    <FormAlert
                      title="Unable to update user"
                      message={actionError.message}
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
