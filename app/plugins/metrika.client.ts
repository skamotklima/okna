import { siteData } from "@/data";
import { reachMetrikaGoal, type MetrikaGoal } from "@/utils/metrika";

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig().public;
  const counterIds = [...new Set([Number(config.metrikaId), Number(config.metrikaPromoId)])]
    .filter((id) => Number.isSafeInteger(id) && id > 0);
  if (!counterIds.length) return;

  let previousUrl = "";
  nuxtApp.hook("page:finish", () => {
    // Anchor navigation is not a separate page view.
    const url = window.location.origin + window.location.pathname + window.location.search;
    if (url === previousUrl) return;
    const ym = (window as Window & { ym?: (...args: unknown[]) => void }).ym;
    try {
      for (const counterId of counterIds) {
        ym?.(counterId, "hit", url, {
          title: document.title,
          referer: previousUrl || document.referrer,
        });
      }
      previousUrl = url;
    } catch {
      // Navigation must continue if analytics is unavailable.
    }
  });

  const socialGoals: [string, MetrikaGoal][] = [
    [siteData.whatsapp, "whatsapp_click"],
    [siteData.telegram, "telegram_click"],
    [siteData.max, "max_click"],
  ];
  const onClick = (event: MouseEvent) => {
    const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!(anchor instanceof HTMLAnchorElement)) return;
    const url = new URL(anchor.href, window.location.href);
    let goal: MetrikaGoal | undefined;
    if (url.protocol === "tel:") goal = "call";
    else if (url.protocol === "mailto:") goal = "email_click";
    else if (url.origin === window.location.origin && url.pathname === "/" && url.hash === "#contact") goal = "contact_open";
    else goal = socialGoals.find(([href]) => href === url.href)?.[1];
    if (goal) reachMetrikaGoal(goal);
  };

  const startedForms = new WeakSet<HTMLFormElement>();
  const onInput = (event: Event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !["name", "phone"].includes(input.name) || !input.value.trim()) return;
    const form = input.closest<HTMLFormElement>("form.contact-form");
    if (!form || startedForms.has(form)) return;
    startedForms.add(form);
    reachMetrikaGoal("form_start");
  };
  document.addEventListener("click", onClick, true);
  document.addEventListener("input", onInput, true);
  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("input", onInput, true);
    });
  }
});
