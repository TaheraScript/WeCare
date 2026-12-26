import {
  BadgeCheck,
  CalendarCheck2,
  CheckCircle2,
  CircleAlert,
  Clock3,
  PlayCircle,
  CheckCheck,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type {
  AppointmentAttendance,
  AppointmentStatus,
} from "@/lib/api/models";
import { cn } from "@/lib/utils";

const appointmentStatusConfig: Record<
  AppointmentStatus,
  { label: string; icon: LucideIcon; styles: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock3,
    styles: "border-clay-200 bg-clay-50 text-clay-800",
  },
  confirmed: {
    label: "Confirmed",
    icon: BadgeCheck,
    styles: "border-brand-200 bg-brand-50 text-brand-800",
  },
  in_progress: {
    label: "In progress",
    icon: CalendarCheck2,
    styles: "border-brand-300 bg-brand-100 text-brand-900",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    styles: "border-border bg-secondary text-secondary-foreground",
  },
  cancelled: {
    label: "Cancelled",
    icon: CircleAlert,
    styles: "border-destructive/30 bg-destructive/10 text-destructive",
  },
};

const nextAppointmentStatus: Partial<
  Record<AppointmentStatus, AppointmentStatus>
> = {
  pending: "in_progress",
  confirmed: "in_progress",
  in_progress: "completed",
};

export function getAppointmentStatusLabel(status: AppointmentStatus): string {
  return appointmentStatusConfig[status].label;
}

export function AppointmentStatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus;
  className?: string;
}) {
  const config = appointmentStatusConfig[status];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={cn(config.styles, className)}>
      <Icon aria-hidden="true" />
      {config.label}
    </Badge>
  );
}

export function getNextAppointmentStatus(
  status: AppointmentStatus
): AppointmentStatus | null {
  return nextAppointmentStatus[status] ?? null;
}

const attendanceConfig: Record<
  AppointmentAttendance,
  { label: string; icon: LucideIcon; styles: string }
> = {
  pending: {
    label: "Attendance unmarked",
    icon: Clock3,
    styles: "border-border bg-secondary text-muted-foreground",
  },
  present: {
    label: "Present",
    icon: CheckCircle2,
    styles: "border-brand-200 bg-brand-50 text-brand-800",
  },
  absent: {
    label: "Absent",
    icon: CircleAlert,
    styles: "border-destructive/30 bg-destructive/10 text-destructive",
  },
};

export function getAttendanceLabel(
  attendance: AppointmentAttendance | undefined
): string {
  return attendanceConfig[attendance ?? "pending"].label;
}

export function AppointmentAttendanceBadge({
  attendance = "pending",
  className,
}: {
  attendance?: AppointmentAttendance;
  className?: string;
}) {
  const config = attendanceConfig[attendance];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={cn(config.styles, className)}>
      <Icon aria-hidden="true" />
      {config.label}
    </Badge>
  );
}

export function getProgressAction(
  status: AppointmentStatus
): { nextStatus: AppointmentStatus; label: string; icon: LucideIcon } | null {
  const nextStatus = getNextAppointmentStatus(status);

  if (!nextStatus) {
    return null;
  }

  if (nextStatus === "completed") {
    return {
      nextStatus,
      label: "Mark completed",
      icon: CheckCheck,
    };
  }

  return {
    nextStatus,
    label: "Move to in-progress",
    icon: PlayCircle,
  };
}
