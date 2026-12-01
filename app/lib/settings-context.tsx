"use client";

import { createContext, useContext } from "react";

import { DEFAULT_SETTINGS, type Settings } from "@/app/lib/settings";

export const SettingsContext = createContext<Settings>(DEFAULT_SETTINGS);

export function useSettings() {
  return useContext(SettingsContext);
}
