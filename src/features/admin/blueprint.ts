import { ADMIN_MODULES } from "@/config/store";

export type AdminMetric = {
  id: (typeof ADMIN_MODULES.analytics)[number];
  value: null;
  history: [];
};

export const adminBlueprint = {
  access: "protected" as const,
  contentModules: ADMIN_MODULES.content,
  analytics: ADMIN_MODULES.analytics.map((id) => ({ id, value: null, history: [] })) satisfies AdminMetric[],
  note: "Connect authentication and persistence before exposing an admin route.",
};