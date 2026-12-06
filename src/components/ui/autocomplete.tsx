"use client";

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import type * as React from "react";
import { Input, type InputProps, inputVariants } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Autocomplete: typeof AutocompletePrimitive.Root =
  AutocompletePrimitive.Root;

export function AutocompleteInput({
  className,
  startAddon,
  variant = "filled",
  shape = "pill",
  size = "default",
  ref,
  ...props
}: Omit<AutocompletePrimitive.Input.Props, "size"> &
  Pick<InputProps, "shape" | "variant"> & {
    startAddon?: React.ReactNode;
    size?: "sm" | "default" | "md" | "lg" | number;
    ref?: React.Ref<HTMLInputElement>;
  }): React.ReactElement {
  const variantSize = typeof size === "number" ? "default" : size;

  return (
    <AutocompletePrimitive.InputGroup
      className={cn(
        inputVariants({ shape, size: variantSize, variant }),
        "not-has-[>*.w-full]:w-fit data-popup-open:shadow-[inset_0_0_0_0.125rem_var(--color-primary)]",
        className,
      )}
      data-shape={shape}
      data-size={variantSize}
      data-slot="autocomplete-input-group"
      data-variant={variant}
    >
      {startAddon && (
        <div
          aria-hidden="true"
          className="pointer-events-none flex shrink-0 items-center justify-center in-data-invalid:text-destructive! text-muted-foreground group-focus-within/input:text-primary [&_svg:not([class*='size-'])]:size-4.5 in-data-[size=lg]:[&_svg:not([class*='size-'])]:size-5 in-data-[size=sm]:[&_svg:not([class*='size-'])]:size-4"
          data-slot="autocomplete-start-addon"
        >
          {startAddon}
        </div>
      )}
      <AutocompletePrimitive.Input
        className="w-full"
        data-slot="autocomplete-input"
        ref={ref}
        render={<Input nativeInput size={variantSize} unstyled />}
        {...props}
      />
    </AutocompletePrimitive.InputGroup>
  );
}

export function AutocompleteItem({
  className,
  children,
  ...props
}: AutocompletePrimitive.Item.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Item
      className={cn(
        "group relative flex min-h-9 pointer-coarse:min-h-10 cursor-default select-none items-center gap-2.5 rounded-lg px-3 py-1.5 font-medium text-sm outline-none",
        "focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2",
        "data-disabled:pointer-events-none data-disabled:opacity-38",
        "[&>svg:not([class*='size-'])]:size-4 [&>svg]:pointer-events-none [&>svg]:shrink-0",
        className,
      )}
      data-slot="autocomplete-item"
      {...props}
    >
      {children}
    </AutocompletePrimitive.Item>
  );
}

export function AutocompleteSeparator({
  className,
  ...props
}: AutocompletePrimitive.Separator.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Separator
      className={cn("mx-2.5 my-1 h-px bg-current opacity-12", className)}
      data-slot="autocomplete-separator"
      {...props}
    />
  );
}

export function AutocompleteGroup({
  className,
  ...props
}: AutocompletePrimitive.Group.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Group
      className={cn("flex flex-col gap-0.5 [[role=group]+&]:mt-1.5", className)}
      data-slot="autocomplete-group"
      {...props}
    />
  );
}

export function AutocompleteGroupLabel({
  className,
  ...props
}: AutocompletePrimitive.GroupLabel.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.GroupLabel
      className={cn(
        "px-3 py-1.5 font-medium text-muted-foreground text-xs",
        className,
      )}
      data-slot="autocomplete-group-label"
      {...props}
    />
  );
}

export function AutocompleteEmpty({
  className,
  ...props
}: AutocompletePrimitive.Empty.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Empty
      className={cn("not-empty:p-3 text-center text-sm opacity-72", className)}
      data-slot="autocomplete-empty"
      {...props}
    />
  );
}

export function AutocompleteList({
  className,
  ...props
}: AutocompletePrimitive.List.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.List
      className={cn(
        "flex max-h-[min(var(--available-height),22rem)] flex-col gap-0.5 overflow-y-auto overflow-x-hidden overscroll-contain rounded-[inherit] [scrollbar-color:color-mix(in_oklab,currentColor_25%,transparent)_transparent] [scrollbar-width:thin] empty:hidden",
        className,
      )}
      data-slot="autocomplete-list"
      {...props}
    />
  );
}

export const AutocompleteCollection: typeof AutocompletePrimitive.Collection =
  AutocompletePrimitive.Collection;
