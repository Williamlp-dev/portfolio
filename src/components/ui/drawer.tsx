"use client";

import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import type * as React from "react";
import { cn } from "@/lib/utils";

export function Drawer({
  swipeDirection = "right",
  ...props
}: DrawerPrimitive.Root.Props): React.ReactElement {
  return <DrawerPrimitive.Root swipeDirection={swipeDirection} {...props} />;
}

interface DrawerPopupProps extends DrawerPrimitive.Popup.Props {
  showBar?: boolean;
  portalProps?: DrawerPrimitive.Portal.Props;
}

export function DrawerPopup({
  showBar = false,
  portalProps,
  className,
  children,
  ...props
}: DrawerPopupProps): React.ReactElement {
  return (
    <DrawerPrimitive.Portal {...portalProps}>
      <DrawerPrimitive.Backdrop
        data-slot="drawer-backdrop"
        className={cn(
          "fixed inset-0 z-50 bg-black opacity-[calc(0.38*(1-var(--drawer-swipe-progress,0)))]",
          "transition-opacity duration-[calc(420ms*var(--drawer-swipe-strength,1))] ease-[cubic-bezier(0.32,0.72,0,1)]",
          "has-[+_*_[data-swiping]]:duration-0",
          "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
        )}
      />

      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        className="fixed inset-0 z-50 flex justify-end"
      >
        <DrawerPrimitive.Popup
          data-slot="drawer-popup"
          className={cn(
            "paper-surface relative flex h-dvh w-[min(21rem,86vw)] flex-col border-l border-dashed border-border bg-background text-foreground shadow-xl outline-none",
            "pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]",
            "transform-[translateX(var(--drawer-swipe-movement-x,0px))]",
            "transition-transform duration-[calc(420ms*var(--drawer-swipe-strength,1))] ease-[cubic-bezier(0.32,0.72,0,1)]",
            "data-swiping:select-none data-swiping:transition-none motion-reduce:transition-none",
            "data-starting-style:transform-[translateX(100%)] data-ending-style:transform-[translateX(100%)]",
            "after:pointer-events-none after:absolute after:inset-y-0 after:left-full after:w-16 after:bg-background",
            className,
          )}
          {...props}
        >
          {showBar && (
            <span
              aria-hidden="true"
              data-slot="drawer-bar"
              className="pointer-events-none absolute top-1/2 left-1.5 h-10 w-1 shrink-0 -translate-y-1/2 rounded-full bg-border"
            />
          )}

          <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col">
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  );
}

export function DrawerHeader({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex h-16 shrink-0 items-center justify-between gap-4 border-b border-dashed border-border px-5",
        className,
      )}
      {...props}
    />
  );
}

export function DrawerTitle({
  className,
  ...props
}: DrawerPrimitive.Title.Props): React.ReactElement {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn(
        "font-heading text-base font-semibold text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function DrawerDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props): React.ReactElement {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export function DrawerPanel({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      data-slot="drawer-panel"
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5",
        className,
      )}
      {...props}
    />
  );
}

export function DrawerFooter({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "shrink-0 space-y-4 border-t border-dashed border-border px-5 py-4",
        className,
      )}
      {...props}
    />
  );
}
