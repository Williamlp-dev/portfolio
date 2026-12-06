"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  copyPortfolioEmail,
  EMAIL_COPY_COOLDOWN_MS,
} from "@/lib/portfolio-actions";
import { cn } from "@/lib/utils";

interface CopyEmailButtonProps {
  label: string;
  variant?: "button" | "inline";
  className?: string;
}

export function CopyEmailButton({
  label,
  variant = "button",
  className,
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (copied) return;
    const status = await copyPortfolioEmail();
    if (status !== "copied") return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, EMAIL_COPY_COOLDOWN_MS);
  };

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "E-mail copiado" : `Copiar e-mail ${label}`}
        className={cn(
          "inline-flex max-w-full cursor-pointer items-center gap-2 font-mono text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
          className,
        )}
      >
        {copied ? (
          <Check className="size-4 shrink-0 text-accent" aria-hidden="true" />
        ) : (
          <Copy
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        )}
        <span className="truncate underline decoration-dashed underline-offset-4">
          {label}
        </span>
      </button>
    );
  }

  return (
    <Button
      size="lg"
      variant="secondary"
      onClick={handleCopy}
      aria-label={copied ? "E-mail copiado" : label}
      className={className}
    >
      {copied ? (
        <Check className="size-4 text-accent" aria-hidden="true" />
      ) : (
        <Copy className="size-4" aria-hidden="true" />
      )}
      <span className="truncate">{label}</span>
    </Button>
  );
}
