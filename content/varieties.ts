import type { Lang } from "@/lib/i18n";
import type { ColorId, Shade, TulipType } from "./colors";

// Stock status is not stored here: it comes from the season source, the variety's product (lineOf)
export type Variety = {
  slug: string;
  name: string;
  color: ColorId; // the stock line
  shades: Shade[]; // the flower's own colors, main first; two of them = a two-tone variety
  type: TulipType;
  description: Record<Lang, string>;
  no?: number; // the catalog number from the CRM (withStock): «09 Strong Love» on the site, in the PDF and the CRM (Nikita 15.12.2026)
};

// 9 → «09», as the PDF catalog writes it
export const varietyNo = (n: number) => String(n).padStart(2, "0");

// Season 2027 bulb order (../bulb-order-2027.md). Shades, type and descriptions: Haakman's props («красный/жёлтый») and photos,
// checked 25.10.2026. The main shade is the stock line, by the client's list of 09.12.2026: cream apart from white; lilac,
// violet and purple are one «Пурпурные» (Argos, Mosni); two-tone under its main color. No stem height: the client took it
// off, the real one depends on how the flower was grown.
const v = (slug: string, name: string, shades: Shade[], type: TulipType, ru: string, kz: string): Variety => ({
  slug,
  name,
  color: shades[0],
  shades,
  type,
  description: { ru, kz },
});

export const VARIETIES: Variety[] = [
  v("strong-love", "Strong Love", ["red"], "classic", "Глубокий тёмно-красный бокал с атласным блеском, цветок 8–10 см на прочном стебле.", "Атлас жылтыры бар терең қою қызыл тостаған, гүлі 8–10 см, сабағы берік."),
  v("first-star", "First Star", ["red"], "classic", "Алый, лепестки заострённые, бутон плотно сомкнут.", "Ал қызыл, күлтелері үшкір, бүршігі тығыз жабық."),
  v("body-builder", "Body Builder", ["red", "yellow"], "classic", "Красный бокал с жёлто-оранжевой каймой по краю лепестков.", "Күлте шетінде сары-қызғылт сары жиегі бар қызыл тостаған."),
  v("hennie-van-der-most", "Hennie van der Most", ["red", "yellow"], "classic", "Красный с широкой золотисто-жёлтой каймой, бутон вытянутый.", "Кең алтын-сары жиекті қызыл гүл, бүршігі созылыңқы."),
  v("roman-empire", "Roman Empire", ["red", "white"], "classic", "Ярко-красный с кремово-белым «пламенем» по краю лепестков.", "Күлте шетінде кілегей-ақ «жалыны» бар ашық қызыл гүл."),
  v("polar-bear", "Polar Bear", ["white"], "classic", "Чисто-белый вытянутый бокал.", "Таза ақ созылыңқы тостаған."),
  v("mrs-medvedeva", "Mrs. Medvedeva", ["white"], "classic", "Белоснежный крупный бокал без оттенков.", "Реңксіз аппақ ірі тостаған."),
  v("fun-for-two", "Fun For Two", ["cream"], "classic", "Кремово-жёлтый, к краям лепестков светлее.", "Кілегей-сары, күлте шеттеріне қарай ағарады."),
  v("cheers", "Cheers", ["cream"], "classic", "Кремовый цветок с лёгким жёлтым оттенком, к раскрытию светлеет до цвета слоновой кости.", "Кремді гүл, сәл сарғыш реңкі бар, ашылған сайын піл сүйегі түсіне дейін ағарады."),
  v("avant-garde", "Avant Garde", ["cream"], "double", "Крупный пионовидный цветок нежного кремово-жёлтого цвета, края светлее; толстый прочный стебель, лёгкий аромат.", "Нәзік кілегей-сары ірі пион тәрізді гүл, шеттері ашығырақ; сабағы жуан әрі берік, жеңіл хош иісі бар."),
  v("argos", "Argos", ["purple"], "classic", "Сиренево-розовый цветок со светлой каймой, классический бокал на прочном стебле.", "Ашық жиекті сиреньді-қызғылт гүл, берік сабақтағы классикалық тостаған."),
  v("barre-alta", "Barre Alta", ["pink"], "classic", "Розовые лепестки к краю светлеют до нежно-розового с коралловым оттенком.", "Қызғылт күлтелер шетіне қарай маржан реңкті нәзік қызғылтқа ауысады."),
  v("first-class", "First Class", ["pink", "white"], "classic", "Белое основание переходит в нежно-розовый верх; цветки долго держатся, стебель прочный.", "Ақ түбі нәзік қызғылт ұшына ауысады; гүлі ұзақ тұрады, сабағы берік."),
  v("gabriella", "Gabriella", ["pink"], "classic", "Заострённые лепестки: нежно-розовое «пламя» переходит в кайму цвета слоновой кости.", "Үшкір күлтелер: нәзік қызғылт «жалын» піл сүйегі түсті жиекке ауысады."),
  v("light-pink-prince", "Light Pink Prince", ["pink"], "classic", "Сиренево-розовый с жемчужным отливом, крупный бокаловидный бутон.", "Інжу жылтырлы сиреньді-қызғылт, бүршігі ірі тостаған тәрізді."),
  v("memphis", "Memphis", ["pink", "white"], "classic", "Белое основание переходит в ярко-розовый верх, прочный стебель.", "Ақ түбі ашық қызғылт ұшына ауысады, сабағы берік."),
  v("mosni", "Mosni", ["purple"], "classic", "Сиренево-розовый вытянутый бокал, к краю лепестков светлее.", "Сиреньді-қызғылт созылыңқы тостаған, күлте шетіне қарай ашығырақ."),
  v("pink-twist", "Pink Twist", ["pink"], "classic", "Яркий насыщенно-розовый, плотный вытянутый бутон.", "Ашық әрі қанық қызғылт, бүршігі тығыз әрі созылыңқы."),
  v("sissi", "Sissi", ["pink"], "classic", "Насыщенно-розовый со светлыми краями и основанием цвета слоновой кости, прочный стебель.", "Жиегі ашық, түбі піл сүйегі түстес қанық қызғылт, сабағы берік."),
  v("tresor", "Tresor", ["pink"], "classic", "Чистый ярко-розовый бокал.", "Таза ашық қызғылт тостаған."),
  v("columbus", "Columbus", ["pink", "white"], "double", "Крупный пионовидный цветок малиново-розового цвета с белой каймой.", "Ақ жиекті таңқурай-қызғылт ірі пион тәрізді гүл."),
  v("mariage", "Mariage", ["pink"], "double", "Нежно-розовый пионовидный цветок, бывает несколько цветков на стебле, стебель прочный.", "Нәзік қызғылт пион тәрізді гүл, кейде бір сабақта бірнеше гүл, сабағы берік."),
  v("strong-gold", "Strong Gold", ["yellow"], "classic", "Насыщенный золотисто-жёлтый цветок 8–10 см на прочном стебле, один из главных сортов на срезку.", "Берік сабақтағы 8–10 см қанық алтын-сары гүл, кесуге арналған негізгі сорттардың бірі."),
  v("novi-sun", "Novi Sun", ["yellow"], "classic", "Дарвинов гибрид: крупный бокал с ярко-жёлтыми лепестками.", "Дарвин гибриді: күлтелері ашық сары ірі тостаған."),
  v("bullit", "Bullit", ["purple"], "classic", "Насыщенно-фиолетовый с атласным блеском, плотный вытянутый бокал на прочном стебле.", "Атлас жылтырлы қанық күлгін, тығыз созылыңқы тостаған, сабағы берік."),
  v("fortress", "Fortress", ["purple"], "classic", "Сиренево-фиолетовый с розовым отливом, крупный бокал.", "Қызғылт реңкті сиреньді-күлгін, тостағаны ірі."),
  v("delta-storm", "Delta Storm", ["orange"], "classic", "Мягкий лососево-оранжевый с тонкой жёлто-оранжевой каймой.", "Жіңішке сары-қызғылт сары жиекті жұмсақ қызғылт сары гүл."),
  v("icoon", "Icoon", ["orange", "yellow"], "double", "Крупные плотные пионовидные цветки 7–10 см: красно-оранжевые с более светлым краем, с ароматом.", "7–10 см тығыз ірі пион тәрізді гүлдер: шеті ашығырақ қызыл-қызғылт сары, хош иісті."),
];

// "Mrs. Medvedeva" → "mrs-medvedeva": the slug of a name typed in the CRM, the same as the ones written above by hand
// shortcut: only Russian letters are transliterated, another alphabet's name gives "" and is not shown; add its letters here when one comes
const RU = "абвгдежзиклмнопрстуфхцчшщъыьэюя";
const LAT = ["a", "b", "v", "g", "d", "e", "zh", "z", "i", "k", "l", "m", "n", "o", "p", "r", "s", "t", "u", "f", "h", "c", "ch", "sh", "sch", "", "y", "", "e", "yu", "ya"];
export const slugOf = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD") // é → e, й → и, ё → е
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[а-я]/g, (c) => LAT[RU.indexOf(c)] ?? "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

// The list above plus the names the seller added on the CRM's Склад, in a line's «Сорта внутри» (Nikita 10.12.2026:
// bulbs can be bought and grown within a season). Such a variety is sold at once, in the line's color and type and from
// its stock, with a swatch for a photo; its photos and description come when it is written above under the same slug.
// A name already above stays where this file puts it, whatever line the CRM lists it in.
// Each gets the number of the product that names it (a product is one variety since 12.12.2026); none = no number shown.
// shortcut: a product off sale is not in `stock`, so its variety shows without a number; take `catalog` too if that matters
export function withStock(stock: { color: ColorId; type: TulipType; varieties?: string[]; number?: number | null }[]): Variety[] {
  const seen = new Set(VARIETIES.map((v) => v.slug));
  const extra: Variety[] = [];
  for (const s of stock)
    for (const name of s.varieties ?? []) {
      const slug = slugOf(name);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      extra.push({ slug, name: name.slice(0, 60), color: s.color, shades: [s.color], type: s.type, description: { ru: "", kz: "" } });
    }
  const no = (slug: string) => stock.find((s) => s.number && s.varieties?.some((n) => slugOf(n) === slug))?.number ?? undefined;
  return [...VARIETIES, ...extra].map((v) => ({ ...v, no: no(v.slug) }));
}

type Line = { color: ColorId; type: TulipType; varieties?: string[] };

// A variety's product on the CRM's Склад: a color × type may have several, one variety each with its own stock (Nikita
// 12.12.2026), so a product that lists the name in «Сорта внутри» comes first, the one with the fewest names if the old
// line still lists it too; else the first of its color × type
export function lineOf<S extends Line>(v: Pick<Variety, "slug" | "color" | "type">, stock: S[]): S | undefined {
  const same = stock.filter((s) => s.color === v.color && s.type === v.type);
  const named = same.filter((s) => s.varieties?.some((n) => slugOf(n) === v.slug));
  return named.sort((a, b) => a.varieties!.length - b.varieties!.length)[0] ?? same[0];
}

// Varieties sold from one product: they share its stock
export function groupOf(x: Pick<Variety, "slug" | "color" | "type">, all: Variety[], stock: Line[]) {
  const line = lineOf(x, stock);
  return all.filter((y) => (line ? lineOf(y, stock) === line : y.color === x.color && y.type === x.type)).map((y) => y.slug);
}

// A line's varieties as catalog filter values: their main shades
export const shadesOf = (x: Pick<Variety, "color" | "type">) => [
  ...new Set(VARIETIES.filter((y) => y.color === x.color && y.type === x.type).map((y) => y.shades[0])),
];
