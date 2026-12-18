import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/orangbot-logo.png"
      alt="OrangBot logo"
      width={size}
      height={size}
      className={cn("shrink-0 select-none", className)}
      priority
    />
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo size={compact ? 30 : 36} />
      <div className="leading-tight">
        <p className="text-[15px] font-semibold tracking-tight text-ink">OrangBot</p>
        {!compact && <p className="text-xs text-muted">Modern AI Assistant</p>}
      </div>
    </div>
  );
}
