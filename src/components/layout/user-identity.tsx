import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { CurrentUser } from "@/hooks/use-current-user";
import type { UserRole } from "@/lib/api/models";
import { cn } from "@/lib/utils";

const roleLabels: Record<UserRole, string> = {
  patient: "Patient",
  operator: "Operator",
  admin: "Admin",
};

const roleBadgeStyles: Record<UserRole, string> = {
  patient:
    "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-300",
  operator:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300",
  admin:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300",
};

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.trim();
  if (!source) {
    return "WC";
  }

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

export function UserAvatar({
  user,
  className,
}: {
  user: CurrentUser;
  className?: string;
}) {
  return (
    <Avatar className={cn("size-9", className)}>
      {user.image ? (
        <AvatarImage src={user.image} alt={user.name} className="object-cover" />
      ) : null}
      <AvatarFallback className="bg-brand-50 font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
        {getInitials(user.name, user.email)}
      </AvatarFallback>
    </Avatar>
  );
}

export function RoleBadge({
  role,
  className,
}: {
  role: UserRole;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("capitalize", roleBadgeStyles[role], className)}
    >
      {roleLabels[role]}
    </Badge>
  );
}

export function UserIdentity({
  user,
  className,
}: {
  user: CurrentUser;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <UserAvatar user={user} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm leading-tight font-medium">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <RoleBadge role={user.role} />
    </div>
  );
}
