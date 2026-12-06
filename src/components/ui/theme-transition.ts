"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";
import { flushSync } from "react-dom";

const SHEET_DURATION_MS = 520;
const SHEET_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

const DIAGONAL_TO_DARK = [
  "polygon(100% 0%, 100% 0%, 100% 0%)",
  "polygon(-105% 0%, 100% 0%, 100% 205%)",
];

const DIAGONAL_TO_LIGHT = [
  "polygon(0% 100%, 0% 100%, 0% 100%)",
  "polygon(0% -105%, 205% 100%, 0% 100%)",
];

const preloadedTextures = new Set<string>();

export function useThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    const oppositeTexture = isDark
      ? "/textures/paper-light.png"
      : "/textures/paper-dark.png";
    if (preloadedTextures.has(oppositeTexture)) return;
    preloadedTextures.add(oppositeTexture);
    const preload = new window.Image();
    preload.src = oppositeTexture;
  }, [isDark]);

  const toggleTheme = () => {
    const currentlyDark =
      typeof document !== "undefined"
        ? document.documentElement.classList.contains("dark")
        : isDark;
    const nextResolved = currentlyDark ? "light" : "dark";
    const goingDark = nextResolved === "dark";
    const systemPrefersDark =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const nextStoredTheme =
      goingDark === systemPrefersDark ? "system" : nextResolved;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (
      typeof document === "undefined" ||
      reduced ||
      !document.startViewTransition
    ) {
      setTheme(nextStoredTheme);
      return;
    }

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextStoredTheme);
      });
      document.documentElement.classList.toggle("dark", goingDark);
      document.documentElement.style.colorScheme = nextResolved;
    });

    void transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: goingDark ? DIAGONAL_TO_DARK : DIAGONAL_TO_LIGHT,
          },
          {
            duration: SHEET_DURATION_MS,
            easing: SHEET_EASING,
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
  };

  return { isDark, toggleTheme };
}
