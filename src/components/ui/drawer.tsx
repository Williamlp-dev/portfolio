"use client";

import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { XIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DrawerPosition = "bottom" | "top" | "left" | "right";

const SWIPE_DIRECTION_MAP: Record<
  DrawerPosition,
  DrawerPrimitive.Root.Props["swipeDirection"]
> = {
  bottom: "down",
  top: "up",
  left: "left",
  right: "right",
};

const DrawerPositionContext = React.createContext<DrawerPosition>("right");

interface DrawerProps extends DrawerPrimitive.Root.Props {
  position?: DrawerPosition;
}

export function Drawer({
  position = "right",
  swipeDirection,
  ...props
}: DrawerProps): React.ReactElement {
  return (
    <DrawerPositionContext.Provider value={position}>
      <DrawerPrimitive.Root
        swipeDirection={swipeDirection ?? SWIPE_DIRECTION_MAP[position]}
        {...props}
      />
    </DrawerPositionContext.Provider>
  );
}

interface DrawerPopupProps extends DrawerPrimitive.Popup.Props {
  position?: DrawerPosition;
  showBar?: boolean;
  showCloseButton?: boolean;
  portalProps?: DrawerPrimitive.Portal.Props;
}

export function DrawerPopup({
  position: positionProp,
  showBar = false,
  showCloseButton = false,
  portalProps,
  className,
  children,
  ...props
}: DrawerPopupProps): React.ReactElement {
  const contextPosition = React.useContext(DrawerPositionContext);
  const position = positionProp ?? contextPosition;

  const isHorizontal = position === "left" || position === "right";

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
        className={cn(
          "fixed inset-0 z-50 flex",
          position === "right" && "justify-end",
          position === "left" && "justify-start",
          position === "bottom" && "items-end",
          position === "top" && "items-start",
        )}
      >
        <DrawerPrimitive.Popup
          data-position={position}
          data-slot="drawer-popup"
          className={cn(
            "paper-surface relative flex bg-background text-foreground shadow-xl outline-none",
            "transition-transform duration-[calc(420ms*var(--drawer-swipe-strength,1))] ease-[cubic-bezier(0.32,0.72,0,1)]",
            "data-swiping:select-none data-swiping:transition-none motion-reduce:transition-none",
            position === "right" && [
              "h-dvh w-[min(21rem,86vw)] flex-col border-l border-dashed border-border",
              "pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]",
              "transform-[translateX(var(--drawer-swipe-movement-x,0px))]",
              "data-starting-style:transform-[translateX(100%)] data-ending-style:transform-[translateX(100%)]",
              "after:pointer-events-none after:absolute after:inset-y-0 after:left-full after:w-16 after:bg-background",
            ],
            position === "left" && [
              "h-dvh w-[min(21rem,86vw)] flex-col border-r border-dashed border-border",
              "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]",
              "transform-[translateX(var(--drawer-swipe-movement-x,0px))]",
              "data-starting-style:transform-[translateX(-100%)] data-ending-style:transform-[translateX(-100%)]",
              "after:pointer-events-none after:absolute after:inset-y-0 after:right-full after:w-16 after:bg-background",
            ],
            position === "bottom" && [
              "max-h-[85dvh] w-full flex-col rounded-t-2xl border-t border-dashed border-border",
              "pb-[env(safe-area-inset-bottom)]",
              "transform-[translateY(var(--drawer-swipe-movement-y,0px))]",
              "data-starting-style:transform-[translateY(100%)] data-ending-style:transform-[translateY(100%)]",
            ],
            position === "top" && [
              "max-h-[85dvh] w-full flex-col rounded-b-2xl border-b border-dashed border-border",
              "pt-[env(safe-area-inset-top)]",
              "transform-[translateY(var(--drawer-swipe-movement-y,0px))]",
              "data-starting-style:transform-[translateY(-100%)] data-ending-style:transform-[translateY(-100%)]",
            ],
            className,
          )}
          {...props}
        >
          {showBar && (
            <span
              aria-hidden="true"
              data-slot="drawer-bar"
              className={cn(
                "pointer-events-none shrink-0 rounded-full bg-border",
                isHorizontal
                  ? cn(
                      "absolute top-1/2 h-10 w-1 -translate-y-1/2",
                      position === "right" ? "left-1.5" : "right-1.5",
                    )
                  : "mx-auto my-2.5 h-1 w-10",
              )}
            />
          )}

          <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col">
            {children}
          </DrawerPrimitive.Content>

          {showCloseButton && (
            <DrawerPrimitive.Close
              aria-label="Fechar"
              className="absolute top-3.5 right-4"
              render={<Button size="icon-sm" variant="secondary" />}
            >
              <XIcon className="size-4" aria-hidden="true" />
            </DrawerPrimitive.Close>
          )}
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
