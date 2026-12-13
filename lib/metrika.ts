import { YM_ID } from "@/content/site";

type Ym = { (...a: unknown[]): void; a?: IArguments[]; l?: number };

// A Yandex Metrica call for the counter in content/site.ts (loaded in instrumentation-client.ts); nothing while there is none
export const ym = (method: string, ...args: unknown[]) => {
  if (YM_ID) (window as unknown as { ym?: Ym }).ym?.(YM_ID, method, ...args);
};

// Yandex's own loader: ym() keeps the calls until tag.js has come
export function loadMetrika() {
  if (!YM_ID) return;
  const w = window as unknown as { ym: Ym };
  w.ym = function () {
    // eslint-disable-next-line prefer-rest-params -- tag.js reads the queued `arguments` objects
    (w.ym.a ??= []).push(arguments);
  };
  w.ym.l = Date.now();
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://mc.yandex.ru/metrika/tag.js";
  document.head.append(s);
  // Webvisor keeps form fields hidden unless the counter's settings say otherwise
  ym("init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
}
