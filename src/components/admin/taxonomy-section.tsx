"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  CheckCircle2,
  CircleAlert,
  Layers,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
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
import { Textarea } from "@/components/ui/textarea";
import { useApiAction } from "@/hooks/use-api-action";
import type {
  Department,
  DepartmentCreateInput,
  Specialty,
  SpecialtyCreateInput,
} from "@/lib/api/models";
import { adminService } from "@/lib/api/services/admin.service";

function ActiveStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      variant="outline"
      className={
        isActive
          ? "border-brand-200 bg-brand-50 text-brand-800"
          : "border-destructive/30 bg-destructive/10 text-destructive"
      }
    >
      {isActive ? "Active" : "Inactive"}
    </Badge>
  );
}

function DepartmentManager({
  departments,
  isLoading,
  isRefreshing,
  errorMessage,
  onRetry,
  reload,
}: {
  departments: Department[];
  isLoading: boolean;
  isRefreshing: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  reload: () => Promise<void>;
}) {
  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<{
    departmentId: string;
    message: string;
  } | null>(null);

  function resetForm() {
    setFormMode(null);
    setEditingId(null);
    setName("");
    setDescription("");
    setIsActive(true);
    setFormError(null);
  }

  function openCreate() {
    resetForm();
    setFormMode("create");
    setNotice(null);
    setDeleteTargetId(null);
    setDeleteError(null);
  }

  function openEdit(department: Department) {
    resetForm();
    setFormMode("edit");
    setEditingId(department.id);
    setName(department.name ?? "");
    setDescription(department.description ?? "");
    setIsActive(department.isActive);
    setNotice(null);
    setDeleteTargetId(null);
    setDeleteError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const nameValue = name.trim();
    const descriptionValue = description.trim();

    if (nameValue.length < 2) {
      setFormError("Department name must be at least 2 characters.");
      return;
    }
    if (nameValue.length > 100) {
      setFormError("Department name must be 100 characters or fewer.");
      return;
    }
    if (descriptionValue.length > 1000) {
      setFormError("Description must be 1000 characters or fewer.");
      return;
    }

    const payload: DepartmentCreateInput = {
      name: nameValue,
      description: descriptionValue || null,
      isActive,
    };

    setFormError(null);
    setIsSubmitting(true);

    try {
      const result =
        formMode === "edit" && editingId
          ? await adminService.updateDepartment(editingId, payload)
          : await adminService.createDepartment(payload);

      if (!result.success) {
        setFormError(
          result.error.message ||
            "Unable to save this department. Please try again."
        );
        return;
      }

      const wasCreate = formMode === "create";
      resetForm();
      setNotice(
        wasCreate
          ? "Department created successfully."
          : "Department updated successfully."
      );
      await reload();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save this department."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(departmentId: string) {
    if (deletingId) {
      return;
    }

    setDeletingId(departmentId);
    setDeleteError(null);
    setNotice(null);

    try {
      const result = await adminService.deleteDepartment(departmentId);

      if (!result.success) {
        setDeleteError({
          departmentId,
          message:
            result.error.message || "Unable to delete this department.",
        });
        return;
      }

      setDeleteTargetId(null);
      if (editingId === departmentId) {
        resetForm();
      }
      setNotice("Department deleted successfully.");
      await reload();
    } catch (error) {
      setDeleteError({
        departmentId,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete this department.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="rounded-panel border border-border bg-background p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-control border border-border bg-card text-brand-700">
            <Building2 className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-semibold tracking-tight">
              Departments
            </h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Create, edit, and remove clinical departments.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isRefreshing ? (
            <span
              role="status"
              className="font-mono text-xs text-muted-foreground"
            >
              Refreshing...
            </span>
          ) : null}
          <Button
            type="button"
            size="sm"
            onClick={openCreate}
            disabled={formMode === "create" || isSubmitting}
          >
            <Plus className="size-4" aria-hidden="true" />
            New department
          </Button>
        </div>
      </div>

      {notice ? (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-panel border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>{notice}</p>
        </div>
      ) : null}

      {formMode ? (
        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="mt-4 rounded-panel border border-border bg-card p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-sm font-semibold tracking-tight">
              {formMode === "edit"
                ? "Edit department"
                : "Create department"}
            </h4>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close department form"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-3 grid gap-3">
            <div className="grid gap-2">
              <Label htmlFor="admin-department-name">Name</Label>
              <Input
                id="admin-department-name"
                required
                minLength={2}
                maxLength={100}
                placeholder="e.g. Cardiology"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="admin-department-description">
                Description (optional)
              </Label>
              <Textarea
                id="admin-department-description"
                rows={2}
                maxLength={1000}
                placeholder="Summarize the department's focus."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                disabled={isSubmitting}
                className="size-4 accent-brand-700"
              />
              Department is active
            </label>
          </div>

          {formError ? (
            <div className="mt-3">
              <FormAlert
                title="Unable to save department"
                message={formError}
              />
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {isSubmitting
                ? "Saving..."
                : formMode === "edit"
                  ? "Save changes"
                  : "Create department"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 grid gap-2"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-panel bg-muted"
            />
          ))}
          <span className="sr-only">Loading departments...</span>
        </div>
      ) : errorMessage && departments.length === 0 ? (
        <div className="mt-4">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load departments</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={onRetry}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : departments.length === 0 ? (
        <p className="mt-4 rounded-panel border border-dashed border-border bg-card px-4 py-6 text-sm text-muted-foreground">
          No departments created yet.
        </p>
      ) : (
        <>
          {errorMessage ? (
            <div className="mt-4">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Department refresh failed</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            </div>
          ) : null}

          <ul className="mt-3 divide-y divide-border border-t border-border">
            {departments.map((department) => {
              const isDeleting = deletingId === department.id;

              return (
                <li key={department.id} className="py-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold tracking-tight">
                          {department.name?.trim() || "Unnamed department"}
                        </p>
                        <ActiveStatusBadge isActive={department.isActive} />
                      </div>
                      {department.description?.trim() ? (
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                          {department.description}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(department)}
                        disabled={Boolean(deletingId) || isSubmitting}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => {
                          setDeleteTargetId(department.id);
                          setDeleteError(null);
                          setNotice(null);
                        }}
                        disabled={Boolean(deletingId) || isSubmitting}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </div>

                  {deleteTargetId === department.id ? (
                    <div className="mt-3 rounded-control border border-destructive/25 bg-destructive/5 p-3.5">
                      <p className="text-sm font-semibold">
                        Delete this department?
                      </p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        It will be removed from WeCare-Server.
                      </p>
                      {deleteError?.departmentId === department.id ? (
                        <div className="mt-3">
                          <FormAlert
                            title="Unable to delete department"
                            message={deleteError.message}
                          />
                        </div>
                      ) : null}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            void handleDelete(department.id);
                          }}
                          disabled={isDeleting}
                        >
                          {isDeleting ? (
                            <Loader2
                              className="size-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Trash2 className="size-4" aria-hidden="true" />
                          )}
                          {isDeleting ? "Deleting..." : "Confirm deletion"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeleteTargetId(null);
                            setDeleteError(null);
                          }}
                          disabled={isDeleting}
                        >
                          Keep department
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

function SpecialtyManager({
  departments,
  specialties,
  isLoading,
  isRefreshing,
  errorMessage,
  onRetry,
  reload,
}: {
  departments: Department[];
  specialties: Specialty[];
  isLoading: boolean;
  isRefreshing: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  reload: () => Promise<void>;
}) {
  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [departmentId, setDepartmentId] = useState("none");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<{
    specialtyId: string;
    message: string;
  } | null>(null);

  function resetForm() {
    setFormMode(null);
    setEditingId(null);
    setName("");
    setDepartmentId("none");
    setDescription("");
    setIsActive(true);
    setFormError(null);
  }

  function openCreate() {
    resetForm();
    setFormMode("create");
    setDepartmentId(departments[0]?.id ?? "none");
    setNotice(null);
    setDeleteTargetId(null);
    setDeleteError(null);
  }

  function openEdit(specialty: Specialty) {
    resetForm();
    const currentDepartmentId =
      specialty.department?.id ?? specialty.departmentId ?? null;
    const resolvedDepartmentId =
      currentDepartmentId &&
      departments.some((department) => department.id === currentDepartmentId)
        ? currentDepartmentId
        : "none";

    setFormMode("edit");
    setEditingId(specialty.id);
    setName(specialty.name ?? "");
    setDepartmentId(resolvedDepartmentId);
    setDescription(specialty.description ?? "");
    setIsActive(specialty.isActive);
    setNotice(null);
    setDeleteTargetId(null);
    setDeleteError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const nameValue = name.trim();
    const descriptionValue = description.trim();

    if (nameValue.length < 2) {
      setFormError("Specialty name must be at least 2 characters.");
      return;
    }
    if (nameValue.length > 100) {
      setFormError("Specialty name must be 100 characters or fewer.");
      return;
    }
    if (descriptionValue.length > 1000) {
      setFormError("Description must be 1000 characters or fewer.");
      return;
    }

    const payload: SpecialtyCreateInput = {
      name: nameValue,
      department: departmentId === "none" ? null : departmentId,
      description: descriptionValue || null,
      isActive,
    };

    setFormError(null);
    setIsSubmitting(true);

    try {
      const result =
        formMode === "edit" && editingId
          ? await adminService.updateSpecialty(editingId, payload)
          : await adminService.createSpecialty(payload);

      if (!result.success) {
        setFormError(
          result.error.message ||
            "Unable to save this specialty. Please try again."
        );
        return;
      }

      const wasCreate = formMode === "create";
      resetForm();
      setNotice(
        wasCreate
          ? "Specialty created successfully."
          : "Specialty updated successfully."
      );
      await reload();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save this specialty."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(specialtyId: string) {
    if (deletingId) {
      return;
    }

    setDeletingId(specialtyId);
    setDeleteError(null);
    setNotice(null);

    try {
      const result = await adminService.deleteSpecialty(specialtyId);

      if (!result.success) {
        setDeleteError({
          specialtyId,
          message:
            result.error.message || "Unable to delete this specialty.",
        });
        return;
      }

      setDeleteTargetId(null);
      if (editingId === specialtyId) {
        resetForm();
      }
      setNotice("Specialty deleted successfully.");
      await reload();
    } catch (error) {
      setDeleteError({
        specialtyId,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete this specialty.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="rounded-panel border border-border bg-background p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-control border border-border bg-card text-brand-700">
            <Layers className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-semibold tracking-tight">
              Specialties
            </h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Manage specialties and connect them to departments.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isRefreshing ? (
            <span
              role="status"
              className="font-mono text-xs text-muted-foreground"
            >
              Refreshing...
            </span>
          ) : null}
          <Button
            type="button"
            size="sm"
            onClick={openCreate}
            disabled={formMode === "create" || isSubmitting}
          >
            <Plus className="size-4" aria-hidden="true" />
            New specialty
          </Button>
        </div>
      </div>

      {notice ? (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-panel border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>{notice}</p>
        </div>
      ) : null}

      {formMode ? (
        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="mt-4 rounded-panel border border-border bg-card p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-sm font-semibold tracking-tight">
              {formMode === "edit" ? "Edit specialty" : "Create specialty"}
            </h4>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close specialty form"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-3 grid gap-3">
            <div className="grid gap-2">
              <Label htmlFor="admin-specialty-name">Name</Label>
              <Input
                id="admin-specialty-name"
                required
                minLength={2}
                maxLength={100}
                placeholder="e.g. Interventional Cardiology"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="admin-specialty-department">Department</Label>
              <Select
                value={departmentId}
                onValueChange={setDepartmentId}
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="admin-specialty-department"
                  className="w-full"
                >
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No department</SelectItem>
                  {departments.map((department) => (
                    <SelectItem key={department.id} value={department.id}>
                      {department.name?.trim() || "Unnamed department"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="admin-specialty-description">
                Description (optional)
              </Label>
              <Textarea
                id="admin-specialty-description"
                rows={2}
                maxLength={1000}
                placeholder="Summarize the specialty's focus."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                disabled={isSubmitting}
                className="size-4 accent-brand-700"
              />
              Specialty is active
            </label>
          </div>

          {formError ? (
            <div className="mt-3">
              <FormAlert
                title="Unable to save specialty"
                message={formError}
              />
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {isSubmitting
                ? "Saving..."
                : formMode === "edit"
                  ? "Save changes"
                  : "Create specialty"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 grid gap-2"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-panel bg-muted"
            />
          ))}
          <span className="sr-only">Loading specialties...</span>
        </div>
      ) : errorMessage && specialties.length === 0 ? (
        <div className="mt-4">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load specialties</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={onRetry}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : specialties.length === 0 ? (
        <p className="mt-4 rounded-panel border border-dashed border-border bg-card px-4 py-6 text-sm text-muted-foreground">
          No specialties created yet.
        </p>
      ) : (
        <>
          {errorMessage ? (
            <div className="mt-4">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Specialty refresh failed</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            </div>
          ) : null}

          <ul className="mt-3 divide-y divide-border border-t border-border">
            {specialties.map((specialty) => {
              const isDeleting = deletingId === specialty.id;

              return (
                <li key={specialty.id} className="py-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold tracking-tight">
                          {specialty.name?.trim() || "Unnamed specialty"}
                        </p>
                        <ActiveStatusBadge isActive={specialty.isActive} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {specialty.department?.name?.trim() ||
                          (specialty.departmentId
                            ? "Department unavailable"
                            : "No department assigned")}
                      </p>
                      {specialty.description?.trim() ? (
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                          {specialty.description}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(specialty)}
                        disabled={Boolean(deletingId) || isSubmitting}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => {
                          setDeleteTargetId(specialty.id);
                          setDeleteError(null);
                          setNotice(null);
                        }}
                        disabled={Boolean(deletingId) || isSubmitting}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </div>

                  {deleteTargetId === specialty.id ? (
                    <div className="mt-3 rounded-control border border-destructive/25 bg-destructive/5 p-3.5">
                      <p className="text-sm font-semibold">
                        Delete this specialty?
                      </p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        It will be removed from WeCare-Server.
                      </p>
                      {deleteError?.specialtyId === specialty.id ? (
                        <div className="mt-3">
                          <FormAlert
                            title="Unable to delete specialty"
                            message={deleteError.message}
                          />
                        </div>
                      ) : null}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            void handleDelete(specialty.id);
                          }}
                          disabled={isDeleting}
                        >
                          {isDeleting ? (
                            <Loader2
                              className="size-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Trash2 className="size-4" aria-hidden="true" />
                          )}
                          {isDeleting ? "Deleting..." : "Confirm deletion"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeleteTargetId(null);
                            setDeleteError(null);
                          }}
                          disabled={isDeleting}
                        >
                          Keep specialty
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export function AdminTaxonomySection({
  onChanged,
}: {
  onChanged?: () => void;
}) {
  const {
    execute: loadDepartments,
    status: departmentStatus,
    data: departments,
    error: departmentError,
  } = useApiAction(adminService.listAllDepartments);
  const {
    execute: loadSpecialties,
    status: specialtyStatus,
    data: specialties,
    error: specialtyError,
  } = useApiAction(adminService.listSpecialties);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  useEffect(() => {
    void loadSpecialties();
  }, [loadSpecialties]);

  const departmentRecords = departments ?? [];
  const specialtyRecords = specialties ?? [];
  const departmentsLoading =
    departmentStatus === "idle" ||
    (departmentStatus === "loading" && !departments);
  const specialtiesLoading =
    specialtyStatus === "idle" ||
    (specialtyStatus === "loading" && !specialties);

  async function reloadAfterDepartmentChange() {
    await loadDepartments();
    await loadSpecialties();
    onChanged?.();
  }

  async function reloadAfterSpecialtyChange() {
    await loadSpecialties();
    onChanged?.();
  }

  return (
    <section
      aria-labelledby="admin-taxonomy-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start gap-3 border-b border-border pb-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
          <Layers className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="admin-taxonomy-heading"
            className="text-lg font-semibold tracking-tight"
          >
            Departments &amp; specialties
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
            Maintain the clinical catalog that specialists and appointment
            search rely on.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <DepartmentManager
          departments={departmentRecords}
          isLoading={departmentsLoading}
          isRefreshing={
            departmentStatus === "loading" && Boolean(departments)
          }
          errorMessage={departmentError?.message ?? null}
          onRetry={() => {
            void loadDepartments();
          }}
          reload={reloadAfterDepartmentChange}
        />
        <SpecialtyManager
          departments={departmentRecords}
          specialties={specialtyRecords}
          isLoading={specialtiesLoading}
          isRefreshing={
            specialtyStatus === "loading" && Boolean(specialties)
          }
          errorMessage={specialtyError?.message ?? null}
          onRetry={() => {
            void loadSpecialties();
          }}
          reload={reloadAfterSpecialtyChange}
        />
      </div>
    </section>
  );
}
