export type MetrikaGoal =
  | "call"
  | "phone_reveal"
  | "invite"
  | "whatsapp_click"
  | "telegram_click"
  | "max_click"
  | "email_click"
  | "contact_open"
  | "form_start";

export function reachMetrikaGoal(goal: MetrikaGoal) {
  if (!import.meta.client) return;
  const config = useRuntimeConfig().public;
  // Preserve the original advertising counter's call/invite events.
  const counterIds = [...new Set([
    Number(config.metrikaId),
    ...(["call", "invite"].includes(goal) ? [Number(config.metrikaPromoId)] : []),
  ])].filter((id) => Number.isSafeInteger(id) && id > 0);
  const ym = (window as Window & { ym?: (...args: unknown[]) => void }).ym;
  if (!ym) return;
  // Analytics must never interrupt a contact action or a successful submission.
  for (const counterId of counterIds) {
    try {
      ym(counterId, "reachGoal", goal);
    } catch {
      // A blocked analytics script must not affect the form.
    }
  }
}
