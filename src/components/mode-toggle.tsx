import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ModeToggle({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none inline-flex items-center justify-center",
        className,
      )}
    >
      <Moon className="size-4 dark:hidden" />
      <Sun className="hidden size-4 dark:block" />
    </span>
  );
}
