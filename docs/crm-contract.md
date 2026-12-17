# Контракт сайт ↔ CRM

Сайт не хранит цены, наличие и заказы — читает и создаёт их через `/public/*` CRM (`lib/crm.ts`, `lib/season.ts`, `lib/orders.ts`). При расхождении побеждает модель данных CRM (`GULDALA_CRM_SPEC.md`), сайт подстраивается. Реализация в CRM — `crm/services/public.ts`, route handlers в `crm/app/public/`.

**Ревизия 23.10.2026 (этап B)** — контракт сверен с моделью CRM, расхождения решены так (помечены **B**):

- `productId` — uuid товара из CRM (не `red-classic`). `color` — поле `products.color` (`red`, `white`, `cream`, `pink`, `yellow`, `purple`, `orange`; `cream` — отдельная линия с 09.12.2026, `purple` показывается как «Пурпурные»), `type` — `products.tulip_type`.
- `pickupMethod: "self"` ↔ `orders.pickup_method = self_pickup`, `"delivery"` ↔ `delivery` (Яндекс Доставка, стоимость по договорённости с продавцом; ревизия 12.11.2026, С3, вместо «своей машины»); `pickupSlot` — строка слота сайта (`"08:00–12:00"`), CRM хранит **начало слота** в `orders.pickup_time` и в `GET /public/orders/{token}` отдаёт `pickup.slot` как `"08:00"`.
- `prices` убран 27.11.2026: сайт берёт цену дня из `priceGrid` (`lib/pricing.ts` `bandsOn`, `basePrice`).
- `season.discount` — скидка за 100 % предоплату (ревизия 12.11.2026, Ц2): `pct` % с цены каждой штуки, если от дня цены до даты выдачи не меньше `minDays` дней; при любой другой предоплате или ближе к выдаче — цена сетки. Округление — до тенге за штуку, как в CRM (`lib/calc.ts` `prepayDiscountPct`, `discounted`). `pct = 0` — скидки нет.
- `priceGrid` (ревизия 27.11.2026, Татьяна: цена по объёму, без разделения на классику и махровые) — по строке на правило `price_rules`: `{ periodEnd: date_to, minStems, pricePerStem }`. Цена одна для всех строк заказа и для любой предоплаты: самый большой `minStems`, до которого дотянул **весь заказ** в штуках; заказ меньше наименьшего — по наименьшему (минимум проверяет `minStems` сезона). Как в CRM: `lib/calc.ts` `findRule`. На сайте период выбирается по `day <= periodEnd` (сетка должна быть без дыр с сегодняшнего дня).
- `season.doublePrice` (ревизия 09.12.2026, прайс на декабрь) — цена пионовидных (махровых) за штуку при любом объёме (`settings.double_price_per_stem`); `0` — своей цены нет, махровые идут по `priceGrid`. Объём для цены классических считается по **всему заказу**, классические и махровые вместе. Как в CRM: `lib/calc.ts` `stemPrice`; на сайте `lib/pricing.ts` `priceOf`.
- Белые (ревизия 17.12.2026, заменяет долю 10 % от 14.12.2026 и `stock[].limited`): лимит на заказ в пачках — 1 пачка белых на каждые `season.whiteEvery` пачек всего заказа, белые входят в счёт (7 пачек = 140 шт → 1 пачка белых; одни белые не проходят) (`settings.white_every_packs`, по умолчанию 7; `0` — лимита нет). Сайт такой заказ не отправляет и пишет «1 пачка белых на каждые N пачек заказа (M шт). Сейчас белых X пач., можно Y», CRM заказ клиента отклоняет текстом «Белые — только вместе с другими цветами: 1 пачка белых на каждые N пачек заказа. Сейчас белых X пач. из Z, можно Y.»; оператор может оформить больше. `maxPacks` — только остаток.
- `stock[].varieties` (ревизия 10.12.2026) — названия сортов линии из поля склада «Сорта внутри» (`products.varieties`, через запятую). Название, которого нет в `content/varieties.ts`, сайт показывает в каталоге в цвете и типе этой линии (`withStock`): без фото и описания, адрес — транслит названия (`slugOf`), остаток и цена — линии. Описание такому сорту добавляют в `content/varieties.ts` под тем же slug, фото — на складе CRM (`photos`). Сорт из кода с сайта через CRM не убирается. Ревизия 12.12.2026: у цвета × типа может быть несколько позиций `stock` (сорт — свой товар со своим остатком); сорт берёт позицию, где он есть в `varieties` (при нескольких — с меньшим их числом), иначе первую своего цвета × типа (`lineOf` в `content/varieties.ts`).
- Номера сортов (ревизия 15.12.2026, Никита: один номер сорта везде — PDF-каталог, сайт, CRM, заказ, накладная, полки склада; номера из каталога заказчика, 01 Barre Alta … 09 Strong Love … 28 Icoon, закреплены навсегда). `stock[].number` — номер товара склада CRM (товар = один сорт с 12.12.2026), `null` — номера нет. Сайт пишет его перед названием сорта, «09 Strong Love», если товар называет этот сорт в `varieties` (`withStock` в `content/varieties.ts`): в карточке, окне и на странице сорта, в оформлении заказа, на странице заказа и в комментарии «Сорта: 09 Strong Love 5 пач.»; поиск каталога находит сорт по номеру. `catalog` — все товары с номером, в продаже или нет, по номеру: список PDF-каталога, остаток его не меняет.
- PDF-каталог (ревизия 15.12.2026) — `GET /guldala-catalog-2027.pdf` на сайте собирается из `catalog` (`lib/catalog-pdf.ts`, раскладка — `lib/catalog-layout.ts`): обложка, «О компании», блок контактов и печать — страницы заказчика из `assets/catalog/template.pdf`, страницы сортов — по типам и цветам в порядке номеров, фото — обложки сортов сайта. Собирается один раз на каждое изменение списка и держится в памяти; пока CRM недоступна или номеров нет, отдаётся сам `template.pdf`.
- `photos` (ревизия 10.12.2026) — убрано 12.12.2026 вместе с загрузкой фото сортов на складе CRM (Никита: с заказчиком не обсуждалось); сайт показывает только встроенные фото.
- `season.negotiableFrom` — с этого числа штук в заказе цена договорная (`settings.negotiable_from_stems`, по умолчанию 50 000, в сезоне 2027 — 30 000; `0` — без порога): сайт такой заказ не отправляет, CRM заказ клиента (`created_by = client`) отклоняет текстом «От N шт цена договорная — напишите нам в WhatsApp».
- `stock.status`: `many` при `available > stock_many_above_stems` (настройка сезона, по умолчанию 2 000 шт), `few` от одной пачки до этого числа, `none` меньше пачки; на сайте «В наличии» / «Ограниченное количество» / «Нет в наличии» (заказчик, 12.12.2026). `maxPacks = floor(available / pack_size)`; `available` — спека §9 (план + корректировки − брони − выдано), считается запросом, без кэша.
- `season.id` — uuid сезона; `season.peakHoursFrom` — `settings.peak_hours_from`, может быть `""` (вечерних часов нет).
- Счёт: в `clients` нет полей БИН и названия организации (спека §6) — `legalType` записывается в `orders.comment_client` первой строкой: `Счёт на физ. лицо` (`person`), иначе `Счёт на юр. лицо «orgName»` (ревизия 14.12.2026: сайт шлёт `legal` и только название компании, без ИП/ТОО и БИН; старые `ip` / `too` от бота дают `Счёт на ИП «…»` / `Счёт на ТОО «…», БИН …`). Менеджеру в Telegram — «Оформление на юр. лицо: …».
- **Холодильник** (убран 09.11.2026: сайт не шлёт `storage` и не показывает ставку; CRM ещё принимает поле, `storageFee` / `pickup.storage` приходят только у старых заказов) (ревизия 24.10.2026): `season.storageFeePerDay` — ₸ в сутки за заказ (`settings.storage_fee_per_day`); при `storage: true` CRM берёт `storageFeePerDay × дни` от дня создания заказа до `pickupDate` и включает в `total` (предоплата — от всего `total`). Сайт считает то же самое для показа (`lib/order.ts` `storageDays`), CRM — окончательно. В `GET /public/orders/{token}` — `storageFee` и `storageDays`.
- `invoice.expiresAt` — `null`: CRM отдаёт ожидающий платёж (`payments.status = pending`) с суммой — счёт Kaspi, который Татьяна выставила руками (`provider: "kaspi"`), или оплату картой, которую клиент начал на сайте (`provider: "online"`, спека §20).
- `events[].type`: `created`, `confirmed` / `prepaid` / `ready` / `issued` / `expired` / `cancelled` (смены статуса), `invoice` (выставлен счёт), `paid` (оплата). Сайт показывает `created / confirmed / invoice / paid` из словаря, остальные — заголовком статуса.
- Ссылка с предзаполнением ведёт на **каталог** `/tulpan/sorta?c=TOKEN` (этап C): сайт кладёт токен в cookie `guldala_c` на 30 дней и подставляет контакты на оформлении `/tulpan/zakaz`, с какой бы страницы клиент туда ни пришёл; `?c=` прямо на `/tulpan/zakaz` тоже работает. Токен — uuid в `conversations.prefill_token`, срок 30 дней от `prefill_token_at`. `items` в ответе prefill CRM пока не отдаёт.
- `prefillToken` в `POST /public/orders` записывается в событие создания заказа; клиент заказа определяется по телефону (спека §9: телефон — идентичность клиента), переписка не переназначается.
- Ошибки: `400 { error: "человеческий текст" }` — сайт показывает текст как есть (по-русски и в казахской версии); `429` — превышен лимит (5 заявок с номера и 20 с IP-адреса в час; сайт передаёт адрес посетителя в `X-Forwarded-For`); `401` — нет или неверный `X-Public-Secret`.
- После успешного `POST /public/orders` сайт ведёт клиента на `/o/{token}?new=1`: страница заказа очищает корзину и показывает, как оплатить. Страницы `/tulpan/zakaz/gotovo` больше нет.
- Заказ на сайте собирается **по сортам** (этап C), а `items` — строки цвета × типа: сайт складывает пачки сортов одного цвета. Выбранные сорта идут первой строкой `comment`: `Сорта: Strong Love — 3 пач., Bullit — 1 пач.`, дальше комментарий клиента. Поэтому `comment` принимается до 2000 символов (клиентский — до 1000).

## Доступ

Все запросы — с сервера сайта с заголовком `X-Public-Secret: <CRM_PUBLIC_SECRET>` (одно значение в env сайта и CRM, `crm/deploy/.env`). Без него CRM отвечает `401`. Адрес CRM — `CRM_URL` (в compose `http://app:3001`, внутри сети Docker).

## GET /public/season/current

```ts
{
  season: {
    id: string;              // uuid сезона
    name: string;
    saleOpen: boolean;       // seasons.status = open
    peakDate: string;        // "2027-03-08"
    pickupFrom: string;      // окно выдачи, seasons.pickup_from
    pickupTo: string;        // seasons.pickup_to
    peakHoursFrom: string;   // с этой даты выдача до 23:00, settings.peak_hours_from; "" = нет
    packSize: number;        // цветков в пачке, settings.pack_size (Склад, ревизия 09.11.2026): сайт считает и пишет пачку по нему
    minStems: number;        // минимальный заказ в штуках, settings.min_order_stems (в сумме по цветам)
    discount: { pct: number; minDays: number }; // скидка за 100 % предоплату, settings.full_prepay_discount_pct / full_prepay_min_days
    onlinePay: boolean; // в CRM подключён банк для карт (PAYMENT_PROVIDER): «Оплатить предоплату» = кнопка картой на странице заказа
    negotiableFrom: number; // с этого числа штук цена договорная, заказ только через Татьяну; 0 = без порога
    doublePrice: number; // цена пионовидных за штуку при любом объёме; 0 = по priceGrid, как классические
    whiteEvery: number; // 1 пачка белых на каждые N пачек заказа, settings.white_every_packs (ревизия 17.12.2026); 0 = без лимита
    prepayments: number[]; // проценты предоплаты, из которых клиент выбирает при оформлении: шаги сезона без 0, 20…100 с шагом 10 (ревизия 17.12.2026)
    balanceDue: string | null; // "2027-02-15": остаток оплаты до этой даты, settings.balance_due_date; null = при выдаче
    stockManyAbove: number; // выше стольких штук — «В наличии», ниже — «Ограниченное количество», по нажатию «Осталось меньше N шт» (settings.stock_many_above_stems, 15.12.2026)
  };
  asOf: string;              // ISO, момент расчёта «сегодня»
  priceGrid: { periodEnd: string; minStems: number; pricePerStem: number }[];
  stock: { productId: string; color: string; type: "classic" | "double"; status: "many" | "few" | "none"; maxPacks: number; varieties: string[]; number: number | null }[];
  catalog: { number: number; name: string; color: string; type: "classic" | "double"; varieties: string[] }[]; // ревизия 15.12.2026
}
```

`404 { error }` — сезона нет.

## POST /public/orders

```ts
// body
{
  items: { productId: string; packs: number }[];
  prepaymentPct: number;         // выбор клиента, один из season.prepayments (ревизия 17.12.2026); CRM проверяет по настройкам сезона
  payNow?: boolean;              // сайт больше не шлёт (ревизия 10.12.2026: оплаты на сайте нет, счёт выставляет менеджер); CRM по-прежнему понимает true (С9, 09.11.2026)
  pickupDate: string;            // YYYY-MM-DD внутри окна выдачи
  pickupSlot: string;            // "08:00–12:00" … "21:00–23:00" — в CRM уходит начало слота
  pickupMethod: "self" | "delivery";
  storage: boolean;
  client: { company: string; name: string; phone: string /* +7… */; email: string /* необязательно: пустая — подтверждение только в WhatsApp */; legalType: "person" | "legal" /* бот: "ip" | "too" */; bin?: string; orgName?: string /* обязательно при legal */ };
  comment: string;
  source: "site";
  prefillToken?: string;         // из ?c=TOKEN
}
// → 200 { orderNumber, token, holdUntil, total, prepaymentAmount, pricesLockedAt: null }
// → 400 { error } — минимум 120 шт, наличие, окно и слот выдачи, телефон, нет цены на сегодня, нет открытого сезона
// → 429 { error } — лимит
```

Сайт проверяет то же самое до отправки, CRM — окончательно, в транзакции с блокировкой остатков (спека §9). Заказ создаётся с `created_by = client`, `channel = site`; при нехватке остатка заказ **не создаётся** (клиентская форма, спека §9). Статус: сайт шлёт заказ без `payNow` (ревизия 10.12.2026) — `new`, менеджер подтверждает бронь, счёт Kaspi выставляет сам, когда клиент готов (в `booking` клиенту — вопрос о предоплате); с `payNow` (С9, сайт не использует) — сразу `confirmed` с бронью на `hold_days`, ценой по сетке этого дня и платежом `pending` (счёт Kaspi на предоплату `prepaymentPct`). Счёт Татьяна выставляет руками и закрывает кнопкой «Оплачено» → `prepaid`. Если в CRM подключена оплата картой (`season.onlinePay`), `payNow` даёт ту же бронь без счёта Kaspi: клиент платит кнопкой на странице заказа. `client.email` пишется в `clients.email` (пустой не стирает старый); письмо-подтверждение со ссылкой на `/o/{token}` и PDF во вложении уходит на заявку (`new`), когда заказ встаёт в `confirmed` и в `prepaid` (К23; ревизия 12.11.2026, П2–П3). Сразу после создания клиенту уходит `booking` через провайдер сообщений, Татьяне — строка в лог CRM (`docker compose logs app | grep '\[site\]'`; Telegram — этап H).

## GET /public/orders/{token}

```ts
{
  orderNumber: string;
  status: "new" | "confirmed" | "prepaid" | "ready" | "issued" | "expired" | "cancelled";
  holdUntil: string | null;      // только для confirmed
  prepaymentPct: number;
  prepayOff: number;             // цены строк со скидкой этого % за 100 % предоплату (Ц4); 0 — без скидки
  items: { productId: string; color: string; type: string; packs: number; stems: number; pricePerStem: number; sum: number }[];
  storageFee: number;            // холодильник, уже в total; 0 — без хранения
  storageDays: number;
  total: number;
  paid: number;
  prepaymentDue: number;
  invoice: { provider: "kaspi" | "online"; amount: number; expiresAt: null } | null;
  payOnline: number; // сумма кнопки «Оплатить картой»: у брони — недостающая предоплата, у prepaid / ready — остаток; 0 — кнопки нет
  pickup: { date: string | null; slot: string; method: "self" | "delivery"; storage: boolean };
  events: { at: string; type: string }[];   // по порядку, см. список типов выше
  asOf: string;                             // часы CRM — для «осталось N дней»
}
```

Открытие страницы пересчитывает незафиксированный заказ по сетке на сегодня, как карточка в CRM. `404` — токена нет.

Страница заказа (С9): `confirmed` с `invoice` — экран «Ожидаем оплату счёта в приложении Kaspi», страница обновляется каждые 10 с, пока заказ не станет `prepaid` («Предоплата получена, заказ оформлен»). `confirmed` без счёта — предоплата выбранного клиентом `prepaymentPct` и остаток (списка `options` при каждом проценте больше нет, ревизия 17.12.2026).

## POST /public/orders/{token}/pay

Тело пустое. Ответ `200 { url }` — страница оплаты банка на сумму `payOnline` (каждый вызов — новая ссылка, прежняя неоплаченная аннулируется); `400 { error }` — оплата картой не подключена, платить нечего, выставлен счёт Kaspi или сумма изменилась; `429` — больше 10 попыток за час по заказу. Банк возвращает клиента на `/o/{token}`, а оплату сообщает CRM колбэком (`/webhooks/payments/<секрет>`) — тогда заказ встаёт в `prepaid`, а страница, пока ждёт, показывает «Ожидаем оплату картой» и обновляется каждые 10 с. Сайт при ошибке возвращает на `/o/{token}?payError=1`.

## GET /public/prefill/{token}

```ts
// → 200 { client: { name: string; company: string; phone: string } }
// → 404, если токен неизвестен или старше 30 дней: сайт молча показывает пустую форму
```

Токен выдаёт кнопка «Ссылка для заказа» в CRM (экран «Расчёт», под текстом ответа клиенту): она дописывает в текст `Оформить заказ на сайте: <SITE_URL>/tulpan/sorta?c=TOKEN`, дальше «Скопировать» или «Отправить в WhatsApp».

## POST /public/leads, POST /public/designer-price

Формы лендинга Botanica (`botanica.<домен>`).

```ts
{ segment: "private" | "office" | "horeca"; phone: string; company?: string; message: string }
{ company: string; phone: string }
// → 200 { ok: true } | 400 { error } | 429
```

Отдельной таблицы лидов нет: CRM создаёт или находит клиента по телефону (`source = inbound_message`, `client_type`: private → `private`, office / horeca → `other`, дизайнер → `landscaper`) и дописывает в `clients.notes` строку с датой, сегментом, компанией и сообщением.

## Свежесть данных

`GET /public/season/current` сайт кэширует не дольше 60 секунд (`lib/season.ts`: `"use cache"`, `cacheLife({ revalidate: 30, expire: 60 })`) и сбрасывает кэш тегом `season` после каждого `POST /public/orders`. Страница заказа и prefill не кэшируются. При сборке образа сайт к CRM не обращается: страницы с данными сезона рендерятся на запрос (`connection()` + `<Suspense>`).
