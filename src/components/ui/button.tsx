"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const BUTTON_SIZE_VARIANTS = {
  xs: "h-8 gap-1.5 px-3 text-xs [--icon:1rem] [--r-square:0.5rem]",
  sm: "h-9 gap-2 px-3.5 text-sm [--icon:1rem] [--r-square:0.625rem]",
  default: "h-10 gap-2 px-4 text-sm [--icon:1.125rem] [--r-square:0.75rem]",
  lg: "h-12 gap-2.5 px-5 text-base [--icon:1.25rem] [--r-square:0.875rem]",
  "icon-xs": "h-8 w-8 px-0 [--icon:1rem] [--r-square:0.5rem]",
  "icon-sm": "h-9 w-9 px-0 [--icon:1rem] [--r-square:0.625rem]",
} as const;

const buttonBaseClasses = [
  "group relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap",
  "rounded-(--r-square) font-medium outline-none",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none disabled:opacity-38 data-disabled:pointer-events-none data-disabled:opacity-38",
  "[&_svg:not([class*='size-'])]:size-(--icon) [&_svg]:pointer-events-none [&_svg]:shrink-0",
  "pointer-coarse:after:-translate-1/2 pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11",
];

const buttonSizeVariants = cva("", {
  defaultVariants: { size: "default" },
  variants: {
    size: BUTTON_SIZE_VARIANTS,
  },
});

export const buttonVariants = cva(buttonBaseClasses, {
  defaultVariants: { size: "default", variant: "default" },
  variants: {
    size: BUTTON_SIZE_VARIANTS,
    variant: {
      default: "bg-primary text-primary-foreground",
      secondary: "bg-secondary text-secondary-foreground",
      outline: "border border-border text-foreground",
    },
  },
});

const buttonTextVariants = cva(buttonBaseClasses, {
  defaultVariants: { variant: "default" },
  variants: {
    variant: {
      default: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      outline: "text-foreground",
    },
  },
});

const buttonBgVariants = cva(
  [
    "pointer-events-none absolute inset-0 z-0 origin-center rounded-[inherit]",
    "transition-transform duration-75 ease-linear",
    "group-active:[transform:scaleX(var(--press-x))]",
    "motion-reduce:transition-none motion-reduce:group-active:[transform:none]",
  ],
  {
    defaultVariants: { variant: "default" },
    variants: {
      variant: {
        default: "paper-surface bg-primary",
        secondary: "paper-surface border border-border bg-popover",
        outline: "border border-border",
      },
    },
  },
);

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonSizeVariants>["size"];
}

export function Button({
  className,
  variant = "default",
  size = "default",
  render,
  children,
  disabled,
  ...props
}: ButtonProps): React.ReactElement {
  const isDisabled = Boolean(disabled);
  const isIconSize = size === "icon-xs" || size === "icon-sm";
  const hasRenderElementChildren =
    React.isValidElement<{ children?: React.ReactNode }>(render) &&
    render.props.children !== undefined;
  const resolvedRender = hasRenderElementChildren
    ? React.cloneElement(render, { children: undefined })
    : render;
  const resolvedChildren =
    children ?? (hasRenderElementChildren ? render.props.children : undefined);

  const defaultProps = {
    children: (
      <>
        <span
          aria-hidden="true"
          className={buttonBgVariants({ variant })}
          data-slot="button-bg"
        />
        <span className="relative z-10 inline-flex items-center justify-center [gap:inherit]">
          {resolvedChildren}
        </span>
      </>
    ),
    className: cn(
      buttonTextVariants({ variant }),
      buttonSizeVariants({ size }),
      isIconSize ? "[--press-x:0.9]" : "[--press-x:0.95]",
      className,
    ),
    "aria-disabled": isDisabled || undefined,
    "data-disabled": isDisabled ? "" : undefined,
    "data-size": size,
    "data-slot": "button",
    "data-variant": variant,
    disabled: resolvedRender ? undefined : isDisabled,
    type: (resolvedRender ? undefined : "button") as "button" | undefined,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render: resolvedRender,
  });
}
