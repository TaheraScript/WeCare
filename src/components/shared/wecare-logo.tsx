import { env } from "@/lib/env";
import { cn } from "@/lib/utils";

interface WeCareLogoProps {
  tone?: "default" | "inverse";
  className?: string;
  wordmarkClassName?: string;
}

export function WeCareLogo({
  tone = "default",
  className,
  wordmarkClassName,
}: WeCareLogoProps) {
  const inverse = tone === "inverse";
  const tile = inverse
    ? "var(--color-brand-50)"
    : "var(--color-brand-900)";
  const ink = inverse
    ? "var(--color-brand-900)"
    : "var(--color-brand-50)";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 32 32"
        className="size-9 shrink-0"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="10.5"
          fill={tile}
        />

        <g
          fill="none"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M16 24.5C14.2 23.4 8 19 8 13.5C8 10.8 10.1 8.8 12.7 8.8C14.2 8.8 15.4 9.5 16 10.7C16.6 9.5 17.8 8.8 19.3 8.8C21.9 8.8 24 10.8 24 13.5C24 19 17.8 23.4 16 24.5Z"
            strokeWidth="2.1"
          />
          <path
            d="M8.4 16H12.4L13.2 17.4L14.8 12.8L16.5 18.2L17.5 16H23.6"
            strokeWidth="1.9"
          />
        </g>
      </svg>
      <span
        className={cn(
          "font-display text-2xl leading-none font-semibold tracking-tight",
          inverse ? "text-brand-50" : "text-foreground",
          wordmarkClassName
        )}
      >
        {env.appName}
      </span>
    </span>
  );
}
