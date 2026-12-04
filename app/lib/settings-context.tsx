"use client";

import { createContext, useContext } from "react";

import { DEFAULT_SETTINGS, type Settings } from "@/app/lib/settings";

export const SettingsContext = createContext<Settings>(DEFAULT_SETTINGS);

export const SettingsUpdateContext = createContext<
  (patch: Partial<Settings>) => void
>(() => {});

export function useSettings() {
  return useContext(SettingsContext);
}

export function useUpdateSettings() {
  return useContext(SettingsUpdateContext);
}
