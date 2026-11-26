"use server";

import { redirect } from "next/navigation";
import { isLang, localHref } from "@/lib/i18n";
import { isToken, payOrder } from "@/lib/orders";

// «Оплатить картой» (spec §20): off to the bank's page; a refusal or a CRM failure comes back as ?payError=1
export async function payByCard(lang: string, token: string) {
  const r = isToken(token) ? await payOrder(token).catch(() => null) : null;
  redirect(r?.ok ? r.data.url : localHref(isLang(lang) ? lang : "ru", `/o/${token}?payError=1`));
}
