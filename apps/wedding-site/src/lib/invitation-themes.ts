export const INVITATION_THEME_IDS = ["rose", "blush", "sage", "maroon", "mono"] as const;

export type InvitationThemeId = (typeof INVITATION_THEME_IDS)[number];

export type InvitationTheme = {
  id: InvitationThemeId;
  label: string;
};

export const INVITATION_THEMES: readonly InvitationTheme[] = [
  { id: "rose", label: "Rose" },
  { id: "blush", label: "Blush" },
  { id: "sage", label: "Sage" },
  { id: "maroon", label: "Maroon" },
  { id: "mono", label: "Hijau" },
];
