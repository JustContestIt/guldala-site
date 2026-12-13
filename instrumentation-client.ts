import { YM_ID } from "@/content/site";
import { loadMetrika, ym } from "@/lib/metrika";

// The page load is Metrica's own hit; calls, WhatsApp, the PDF and form sends are its automatic goals, «order» is ours
loadMetrika();

// A page opened inside the site is no page load, so it is a hit of its own: sent once the new address is in place, so
// the title is the new page's (after ~3 s it goes anyway, say for a redirect elsewhere). A checkout's redirect after its
// server action does not come here: that page gives the «order» goal (SentNotice)
export function onRouterTransitionStart(url: string) {
  if (!YM_ID) return;
  const referer = location.href;
  const to = new URL(url, referer).href;
  let frames = 0;
  const send = () =>
    location.href === to || ++frames > 180 ? ym("hit", location.href, { referer, title: document.title }) : requestAnimationFrame(send);
  requestAnimationFrame(send);
}
