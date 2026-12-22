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
    "border-brand-200 bg-brand-50 text-brand-800 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-300",
  operator:
    "border-clay-200 bg-clay-50 text-clay-800 dark:border-clay-800 dark:bg-clay-900/50 dark:text-clay-200",
  admin:
    "border-brand-800 bg-brand-900 text-brand-50 dark:border-brand-200 dark:bg-brand-100 dark:text-brand-900",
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
        <AvatarImage
          src={user.image}
          alt={user.name}
          className="object-cover"
        />
      ) : null}
      <AvatarFallback className="bg-brand-100 font-semibold text-brand-800">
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
        <p className="truncate text-sm leading-tight font-semibold">
          {user.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <RoleBadge role={user.role} />
    </div>
  );
}
