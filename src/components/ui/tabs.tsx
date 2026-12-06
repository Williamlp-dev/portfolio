"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import type React from "react";
import { cn } from "@/lib/utils";

export function Tabs({
  className,
  ...props
}: TabsPrimitive.Root.Props): React.ReactElement {
  return (
    <TabsPrimitive.Root
      className={cn("flex flex-col gap-2", className)}
      data-slot="tabs"
      {...props}
    />
  );
}

export function TabsList({
  className,
  children,
  ...props
}: TabsPrimitive.List.Props): React.ReactElement {
  return (
    <TabsPrimitive.List
      className={cn(
        "group/tabs-list relative z-0 flex w-fit items-center justify-center gap-0.5 rounded-xl bg-[color-mix(in_oklab,var(--color-background),var(--color-foreground)_6%)] p-1 text-muted-foreground [--tab-h:2rem] [--tab-on:var(--color-primary-foreground)] [--tab-r:var(--radius-lg)]",
        className,
      )}
      data-slot="tabs-list"
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        className="absolute bottom-0 left-0 -z-1 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) -translate-y-(--active-tab-bottom) rounded-(--tab-r) bg-primary shadow-xs duration-150 ease-linear [transition-property:width,translate] motion-reduce:transition-none"
        data-slot="tab-indicator"
      />
    </TabsPrimitive.List>
  );
}

export function TabsTab({
  className,
  ...props
}: TabsPrimitive.Tab.Props): React.ReactElement {
  return (
    <TabsPrimitive.Tab
      className={cn(
        "relative z-1 flex h-(--tab-h) shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-(--tab-r) px-3.5 font-medium text-muted-foreground text-sm leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-disabled:pointer-events-none data-active:text-(--tab-on,var(--color-primary-foreground)) data-disabled:opacity-38",
        "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      data-slot="tabs-tab"
      {...props}
    />
  );
}
