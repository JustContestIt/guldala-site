// A season in the CRM's shape for the unit tests: two periods, cheaper from 1 000 stems, negotiable from 3 000
import type { SeasonCurrent } from "./season";

export const ID = {
  red: "11111111-1111-4111-8111-111111111111",
  white: "22222222-2222-4222-8222-222222222222",
  pink: "33333333-3333-4333-8333-333333333333",
  orange: "44444444-4444-4444-8444-444444444444",
  whiteDouble: "55555555-5555-4555-8555-555555555555",
};


export const season: SeasonCurrent = {
  season: { id: "2027", name: "Сезон 8 марта 2027", saleOpen: true, peakDate: "2027-03-08", pickupFrom: "2027-03-01", pickupTo: "2027-03-08", peakHoursFrom: "2027-03-05", packSize: 30, minStems: 120, discount: { pct: 10, minDays: 30 }, negotiableFrom: 3_000, prepayments: [20, 30, 40, 50, 60, 70, 80, 90, 100] },
  asOf: "2026-10-21T07:00:00.000Z",
  priceGrid: [
    { periodEnd: "2026-11-30", minStems: 120, pricePerStem: 100 },
    { periodEnd: "2026-11-30", minStems: 1_000, pricePerStem: 90 },
    { periodEnd: "2027-03-07", minStems: 120, pricePerStem: 130 },
    { periodEnd: "2027-03-07", minStems: 1_000, pricePerStem: 120 },
  ],
  stock: [
    { productId: ID.red, color: "red", type: "classic", status: "many", maxPacks: 100 },
    { productId: ID.white, color: "white", type: "classic", status: "many", maxPacks: 100 },
    { productId: ID.pink, color: "pink", type: "classic", status: "few", maxPacks: 8 },
    { productId: ID.orange, color: "orange", type: "classic", status: "none", maxPacks: 0 },
    { productId: ID.whiteDouble, color: "white", type: "double", status: "many", maxPacks: 30 },
  ],
};
