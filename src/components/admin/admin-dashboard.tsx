"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Activity,
  Building2,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Department, Doctor, Specialty, SupportTicket } from "@/lib/api/models";
import { adminService } from "@/lib/api/services/admin.service";
import {
  workspaceService,
  type AdminAnalytics,
  type AdminUser,
  type AuditTransaction,
} from "@/lib/api/services/workspace.service";

export function AdminDashboard() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [applications, setApplications] = useState<Doctor[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [transactions, setTransactions] = useState<AuditTransaction[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newDepartment, setNewDepartment] = useState("");
  const [newSpecialty, setNewSpecialty] = useState("");
  const [specialtyDept, setSpecialtyDept] = useState("");

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const results = await Promise.all([
      workspaceService.adminAnalytics(),
      workspaceService.adminApplications(),
      workspaceService.adminUsers(),
      workspaceService.adminDepartments(),
      workspaceService.adminSpecialties(),
      workspaceService.adminTransactions(),
      workspaceService.adminSupportTickets(),
    ]);
    const [analyticsR, appsR, usersR, deptsR, specsR, txR, ticketsR] = results;
    if (analyticsR.success) setAnalytics(analyticsR.data);
    if (appsR.success) setApplications(appsR.data);
    if (usersR.success) setUsers(usersR.data);
    if (deptsR.success) setDepartments(deptsR.data);
    if (specsR.success) setSpecialties(specsR.data);
    if (txR.success) setTransactions(txR.data);
    if (ticketsR.success) setTickets(ticketsR.data);
    const failed = results.find((result) => !result.success);
    if (failed && !failed.success) setError(failed.error.message);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!specialtyDept && departments.length > 0) {
      setSpecialtyDept(departments[0].id);
    }
  }, [departments, specialtyDept]);

  async function reviewDoctor(doctor: Doctor, approve: boolean) {
    setBusy(`doctor-${doctor.id}`);
    const result = await adminService.verifyDoctor(doctor.id, {
      verificationStatus: approve ? "verified" : "rejected",
      isVerified: approve,
    });
    if (result.success) {
      toast.success(approve ? "Doctor approved." : "Doctor rejected.");
      await loadAll();
    } else {
      toast.error(result.error.message || "Unable to update doctor verification.");
    }
    setBusy(null);
  }

  async function setRole(userId: string, role: AdminUser["role"]) {
    setBusy(`user-${userId}`);
    const result = await workspaceService.adminSetRole(userId, role);
    if (result.success) {
      toast.success("User role updated.");
      await loadAll();
    } else {
      toast.error(result.error.message || "Unable to update role.");
    }
    setBusy(null);
  }

  async function toggleActive(user: AdminUser) {
    setBusy(`user-${user.id}`);
    const result = user.isActive
      ? await workspaceService.adminSuspend(user.id)
      : await workspaceService.adminReactivate(user.id);
    if (result.success) {
      toast.success(user.isActive ? "User suspended." : "User reactivated.");
      await loadAll();
    } else {
      toast.error(result.error.message || "Unable to update user status.");
    }
    setBusy(null);
  }

  async function advanceTicket(ticket: SupportTicket) {
    const nextStatus: Record<string, SupportTicket["status"]> = {
      open: "in_progress",
      in_progress: "resolved",
      resolved: "closed",
      closed: "closed",
    };
    const status = nextStatus[ticket.status] ?? "resolved";
    setBusy(`ticket-${ticket.id}`);
    const result = await workspaceService.adminUpdateSupportTicket(ticket.id, {
      status,
    });
    if (result.success) {
      toast.success(`Ticket marked ${status.replace("_", " ")}.`);
      await loadAll();
    } else {
      toast.error(result.error.message || "Unable to update ticket.");
    }
    setBusy(null);
  }
  async function handleAddDepartment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newDepartment.trim()) return;
    setBusy("department");
    const result = await workspaceService.adminCreateDepartment(newDepartment.trim());
    if (result.success) {
      toast.success("Department created.");
      setNewDepartment("");
      await loadAll();
    } else {
      toast.error(result.error.message || "Unable to create department.");
    }
    setBusy(null);
  }

  async function handleDeleteDepartment(id: string) {
    setBusy(`dept-${id}`);
    const result = await workspaceService.adminDeleteDepartment(id);
    if (result.success) {
      toast.success("Department deleted.");
      await loadAll();
    } else {
      toast.error(result.error.message || "Unable to delete department.");
    }
    setBusy(null);
  }

  async function handleDeleteSpecialty(specialtyId: string) {
    setBusy(`specialty-${specialtyId}`);
    const result = await workspaceService.adminDeleteSpecialty(specialtyId);
    if (result.success) {
      toast.success("Specialty deleted.");
      await loadAll();
    } else {
      toast.error(result.error.message || "Unable to delete specialty.");
    }
    setBusy(null);
  }

  async function handleAddSpecialty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newSpecialty.trim()) return;
    setBusy("specialty");
    const result = await workspaceService.adminCreateSpecialty(
      newSpecialty.trim(),
      specialtyDept || null
    );
    if (result.success) {
      toast.success("Specialty created.");
      setNewSpecialty("");
      await loadAll();
    } else {
      toast.error(result.error.message || "Unable to create specialty.");
    }
    setBusy(null);
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col gap-5 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-medium text-muted-foreground">Admin dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
            Platform oversight
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            Verify doctors, manage users and departments, and audit platform
            transactions and analytics.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => void loadAll()}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {error ? (
        <div className="mt-6 max-w-xl">
          <FormAlert title="Some admin data could not be loaded" message={error} />
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total revenue", value: `$${Number(analytics?.totalRevenue ?? 0).toFixed(2)}`, icon: Activity },
          { label: "Total users", value: String(analytics?.totalUsers ?? 0), icon: Users },
          { label: "Active appointments", value: String(analytics?.activeAppointments ?? 0), icon: CheckCircle2 },
          { label: "Total appointments", value: String(analytics?.totalAppointments ?? 0), icon: ShieldCheck },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-panel border border-border bg-card p-5">
              <Icon className="size-5 text-brand-700" aria-hidden="true" />
              <p className="mt-3 text-xs text-muted-foreground">{item.label}</p>
              <p className="mt-1 font-display text-3xl font-medium">{isLoading ? "…" : item.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-panel border border-border bg-card p-5">
          <h2 className="text-lg font-semibold tracking-tight">Doctor verification</h2>
          {applications.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No doctor applications found.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {applications.map((doctor) => (
                <li key={doctor.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium">{doctor.name ?? doctor.specialty ?? "Doctor"}</p>
                    <p className="text-xs text-muted-foreground">
                      {doctor.specialty ?? doctor.specialization ?? "Specialty not listed"} ·{" "}
                      {doctor.department?.name ?? "No department"} · ${doctor.consultationFee}
                    </p>
                    <Badge variant="outline" className="mt-1 capitalize">{doctor.verificationStatus}</Badge>
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs">
                      {doctor.licenseDocumentUrl || doctor.licenseUrl ? (
                        <a
                          className="font-medium text-brand-800 underline-offset-4 hover:underline"
                          href={doctor.licenseDocumentUrl ?? doctor.licenseUrl ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View license document
                        </a>
                      ) : null}
                      {doctor.certificateUrl ? (
                        <a
                          className="font-medium text-brand-800 underline-offset-4 hover:underline"
                          href={doctor.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View certificate
                        </a>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" disabled={busy === `doctor-${doctor.id}`} onClick={() => void reviewDoctor(doctor, true)}>
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      Approve
                    </Button>
                    <Button type="button" size="sm" variant="outline" disabled={busy === `doctor-${doctor.id}`} onClick={() => void reviewDoctor(doctor, false)}>
                      <XCircle className="size-4" aria-hidden="true" />
                      Reject
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-panel border border-border bg-card p-5">
          <h2 className="text-lg font-semibold tracking-tight">Users &amp; roles</h2>
          {users.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No users found.</p>
          ) : (
            <ul className="mt-3 max-h-96 divide-y divide-border overflow-y-auto">
              {users.map((user) => (
                <li key={user.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name ?? "User"}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={user.role} onValueChange={(value) => { if (value === "patient" || value === "operator" || value === "admin") void setRole(user.id, value); }}>
                      <SelectTrigger className="h-8 w-28" aria-label={`Role for ${user.email}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="patient">Patient</SelectItem>
                        <SelectItem value="operator">Operator</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button type="button" size="sm" variant="outline" disabled={busy === `user-${user.id}`} onClick={() => void toggleActive(user)}>
                      {user.isActive ? "Suspend" : "Reactivate"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-panel border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <Building2 className="size-5 text-brand-700" aria-hidden="true" />
            Departments
          </h2>
          <form onSubmit={handleAddDepartment} className="mt-3 flex gap-2">
            <Input placeholder="New department name" value={newDepartment} onChange={(e) => setNewDepartment(e.target.value)} />
            <Button type="submit" disabled={busy === "department"}>
              {busy === "department" ? <Loader2 className="size-4 animate-spin" /> : "Add"}
            </Button>
          </form>
          <ul className="mt-3 divide-y divide-border">
            {departments.map((department) => (
              <li key={department.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>{department.name}</span>
                <Button type="button" size="sm" variant="ghost" disabled={busy === `dept-${department.id}`} onClick={() => void handleDeleteDepartment(department.id)}>
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-panel border border-border bg-card p-5">
          <h2 className="text-lg font-semibold tracking-tight">Specialties</h2>
          <form onSubmit={handleAddSpecialty} className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <Input placeholder="Specialty name" value={newSpecialty} onChange={(e) => setNewSpecialty(e.target.value)} />
            <Select value={specialtyDept} onValueChange={setSpecialtyDept}>
              <SelectTrigger><SelectValue placeholder="Department" /></SelectTrigger>
              <SelectContent>
                {departments.map((department) => (
                  <SelectItem key={department.id} value={department.id}>{department.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" disabled={busy === "specialty"}>
              {busy === "specialty" ? <Loader2 className="size-4 animate-spin" /> : "Add"}
            </Button>
          </form>
          <ul className="mt-3 divide-y divide-border">
            {specialties.map((specialty) => (
              <li key={specialty.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>{specialty.name}</span>
                <span className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{specialty.department?.name ?? "No department"}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={busy === `specialty-${specialty.id}`}
                    onClick={() => void handleDeleteSpecialty(specialty.id)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 rounded-panel border border-border bg-card p-5">
        <h2 className="text-lg font-semibold tracking-tight">Transaction audit</h2>
        {transactions.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No payment transactions recorded yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3">Patient</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Method</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Transaction</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="py-2.5 pr-3">{transaction.patient?.name ?? transaction.patientId ?? "Unknown"}</td>
                    <td className="py-2.5 pr-3 font-medium">
                      {transaction.amount} {transaction.currency}
                    </td>
                    <td className="py-2.5 pr-3 capitalize">{(transaction.method ?? "unknown").replace("_", " ")}</td>
                    <td className="py-2.5 pr-3"><Badge variant="outline" className="capitalize">{transaction.status}</Badge></td>
                    <td className="py-2.5 pr-3 font-mono text-xs">{transaction.transactionId ?? "—"}</td>
                    <td className="py-2.5 text-xs text-muted-foreground">
                      {transaction.createdAt ? String(transaction.createdAt).slice(0, 10) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-8 rounded-panel border border-border bg-card p-5">
        <h2 className="text-lg font-semibold tracking-tight">Support tickets</h2>
        {tickets.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No support tickets submitted yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {tickets.map((ticket) => (
              <li key={ticket.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium">{ticket.subject ?? "Support request"}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {ticket.name ?? "Unknown"} Â· {ticket.email ?? "No email"}
                  </p>
                  <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{ticket.message}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize">
                    {ticket.status.replace("_", " ")}
                  </Badge>
                  {ticket.status !== "closed" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busy === `ticket-${ticket.id}`}
                      onClick={() => void advanceTicket(ticket)}
                    >
                      Advance status
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>    </section>
  );
}
