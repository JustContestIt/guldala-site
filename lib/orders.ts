import { crmGet, crmPost } from "./crm";
import type { QuoteLine } from "./order";
import type { PrepaymentPct } from "./season";

export type OrderStatus = "new" | "confirmed" | "prepaid" | "ready" | "issued" | "expired" | "cancelled";

// Response of GET /public/orders/{token} (docs/crm-contract.md)
export type PublicOrder = {
  orderNumber: string;
  status: OrderStatus;
  holdUntil: string | null;
  prepaymentPct: PrepaymentPct;
  prepayOff?: number; // the item prices are this % off for a 100 % prepayment (review 12.11.2026, Ц4)
  items: QuoteLine[];
  storageFee: number; // the fridge until pickup, already in total
  storageDays: number;
  total: number;
  paid: number;
  prepaymentDue: number;
  // an awaited payment: Tatiana's Kaspi invoice, or a card payment the client started here (online)
  invoice: { provider: "kaspi" | "online"; amount: number; expiresAt: string | null } | null;
  payOnline?: number; // the card button's sum: the prepayment still due, then the balance; 0 / none = no button
  // a booking (confirmed, no invoice): the order at every prepayment by the prices held until holdUntil; [] otherwise
  options: { pct: PrepaymentPct; total: number; prepayment: number }[];
  pickup: { date: string; slot: string; method: "self" | "delivery"; storage: boolean };
  events: { at: string; type: string }[]; // created / confirmed / invoice / paid / an order status
  asOf: string;
};

const TOKEN = /^[0-9a-f-]{36}$/i;
export const isToken = (s: string) => TOKEN.test(s);

// Always fresh: the client opens this page to see what changed
export const getOrder = (token: string) => (TOKEN.test(token) ? crmGet<PublicOrder>(`/orders/${token}`) : Promise.resolve(null));

// «Оплатить картой»: the CRM asks the bank for a fresh payment page for what is due now
export const payOrder = (token: string) => crmPost<{ url: string }>(`/orders/${token}/pay`, {});

// ?c=TOKEN from a WhatsApp link: the client's contacts for the order form; null = unknown or older than 30 days
export const getPrefill = (token: string) =>
  TOKEN.test(token) ? crmGet<{ client: { name: string; company: string; phone: string } }>(`/prefill/${token}`) : Promise.resolve(null);
