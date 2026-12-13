export type SettingsSectionId = "account" | "preferences";

export interface SettingsSectionMeta {
  id: SettingsSectionId;
  label: string;
  description: string;
}

export const SETTINGS_SECTIONS: readonly SettingsSectionMeta[] = [
  {
    id: "account",
    label: "Account & Sync",
    description: "Profile name and Google backup.",
  },
  {
    id: "preferences",
    label: "Preferences & Data",
    description: "Theme, CSV export, and walkthrough.",
  },
];

export function resolveNextDarkModeToggle(
  currentDarkMode: boolean,
  targetMode: "light" | "dark",
): boolean {
  const wantsDark = targetMode === "dark";
  return wantsDark !== currentDarkMode;
}
