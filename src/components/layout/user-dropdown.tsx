"use client";

import Link from "next/link";
import {
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  Loader2,
  LogOut,
  Settings,
  type LucideIcon,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CurrentUser } from "@/hooks/use-current-user";
import { getAccountLinks, type AccountLinkKey } from "@/lib/navigation";

import { RoleBadge, UserAvatar, UserIdentity } from "./user-identity";

const accountIcons: Record<AccountLinkKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  appointments: CalendarDays,
  profile: Settings,
};

interface UserDropdownProps {
  user: CurrentUser;
  isLoggingOut: boolean;
  onLogout: () => void | Promise<void>;
}

export function UserDropdown({
  user,
  isLoggingOut,
  onLogout,
}: UserDropdownProps) {
  const accountLinks = getAccountLinks(user.role);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Open account menu for ${user.name}`}
          className="group flex items-center gap-2 rounded-full border border-border/70 bg-background/60 py-1 pr-2.5 pl-1 transition-colors outline-hidden hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:bg-accent"
        >
          <UserAvatar user={user} />
          <span className="max-w-28 truncate text-sm font-medium">
            {user.name}
          </span>
          <RoleBadge role={user.role} />
          <ChevronDown
            className="size-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
            aria-hidden="true"
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="p-2">
          <UserIdentity user={user} />
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          {accountLinks.map((link) => {
            const Icon = accountIcons[link.key];

            return (
              <DropdownMenuItem key={link.key} asChild>
                <Link href={link.href} className="cursor-pointer">
                  <Icon aria-hidden="true" />
                  <span>{link.label}</span>
                </Link>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onSelect={() => {
            void onLogout();
          }}
        >
          {isLoggingOut ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <LogOut aria-hidden="true" />
          )}
          {isLoggingOut ? "Logging out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
