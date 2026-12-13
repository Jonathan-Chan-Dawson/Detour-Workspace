import { type Quest, energy, places, vibes, people } from "./catalog";
import { categories } from "./transfer";
import {
  isThemeName,
  isAppearanceMode,
  type ThemeName,
  type AppearanceMode,
} from "./palettes";
export const modes = [
  "Classic",
  "Quick Fix",
  "Chaos",
  "Pick Three",
  "Pass & Play",
  "Adventure Chain",
  "Mystery",
];
export const tips = [
  "One surprise, ready to play.",
  "Fifteen minutes or less.",
  "A surprise with an extra rule.",
  "Deal three cards and keep your favorite.",
  "Vote in secret on one phone. Ties go to a draw.",
  "Three stops in one setting, on one budget.",
  "Reveal the instructions one step at a time.",
];
export const options = {
  who: people,
  time: ["Any", "5", "15", "30", "60", "120"],
  budget: ["Any", "0", "5", "15"],
  place: ["Any", ...places],
  vibe: ["Any", ...vibes],
  energy: ["Any", ...energy],
  travel: ["Any", "Stay here", "Walking"],
};
export type Key = keyof typeof options;
export const defaults = {
  who: "Anyone",
  time: "Any",
  budget: "Any",
  place: "Any",
  vibe: "Any",
  energy: "Any",
  travel: "Any",
  seated: false,
  easy: false,
  bare: false,
};
export type Filters = typeof defaults;
export type Run = {
  cards: Quest[];
  twist: string;
  mode: string;
  step: number;
  remaining: number;
  end: number;
};
export type Entry = {
  q: Quest;
  date: number;
  note: string;
  photo: string;
  mode: string;
  twist: string;
};
export const initial = {
  version: 1,
  theme: "Sunflower" as ThemeName,
  appearance: "dark" as AppearanceMode,
  filters: defaults,
  locks: [] as Key[],
  exclude: [] as string[],
  personal: true,
  haptics: true,
  sound: false,
  reduced: false,
  fast: false,
  daily: false,
  weekly: false,
  quiet: false,
  ping: false,
  customRoll: true,
  custom: [] as Quest[],
  saved: [] as Quest[],
  recent: [] as Quest[],
  hidden: [] as string[],
  log: [] as Entry[],
  active: null as Run | null,
};
export type State = typeof initial;
export function matches(q: Quest, f: Filters) {
  return (
    (f.who === "Anyone" ||
      q.people === "Anyone" ||
      q.people === f.who ||
      (q.people === "Friends" && f.who !== "Solo")) &&
    (f.time === "Any" || q.minutes <= +f.time) &&
    (f.budget === "Any" || q.cost <= +f.budget) &&
    (f.place === "Any" ||
      q.place === f.place ||
      (f.place === "Indoors" && q.place === "Home")) &&
    (f.vibe === "Any" || q.vibe === f.vibe) &&
    (f.energy === "Any" || q.energy === f.energy) &&
    (f.travel === "Any" ||
      !q.travel ||
      (f.travel === "Walking" && q.place === "Outdoors" && q.id !== "bike")) &&
    (!f.seated || q.seated) &&
    (!f.easy || q.energy === "Relaxed") &&
    (!f.bare || q.gear === "None")
  );
}
export function eligible(pool: Quest[], s: State, mode: string) {
  return pool.filter(
    (q) =>
      matches(q, s.filters) &&
      !s.hidden.includes(q.id) &&
      !s.exclude.includes(q.deck) &&
      (mode !== "Quick Fix" || q.minutes <= 15) &&
      (mode !== "Pass & Play" ||
        q.people === "Anyone" ||
        q.people === "Friends"),
  );
}
export function draw(pool: Quest[], s: State, mode: string, rng = Math.random) {
  const f = s.filters;
  if (mode === "Pass & Play" && f.who === "Solo") return [];
  const liked = new Set(
    s.personal ? [...s.saved, ...s.log.map((x) => x.q)].map((x) => x.deck) : [],
  );
  const ranked = eligible(pool, s, mode)
    .map((q) => ({
      q,
      score:
        rng() * (liked.has(q.deck) ? 1.35 : 1) -
        (s.recent.some((x) => x.family === q.family) ? 2 : 0) -
        (s.recent.some((x) => x.id === q.id) ? 3 : 0) -
        (s.recent[0]?.id === q.id ? 10 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.q);
  if (mode === "Adventure Chain") {
    const time = f.time === "Any" ? Infinity : +f.time,
      cost = f.budget === "Any" ? Infinity : +f.budget;
    for (const a of ranked) {
      const rest = ranked.filter(
        (b) =>
          b.place === a.place &&
          b.family !== a.family &&
          a.minutes + b.minutes + 5 <= time &&
          a.cost + b.cost <= cost,
      );
      for (const b of rest) {
        const c = rest.find(
          (x) =>
            x.family !== b.family &&
            a.minutes + b.minutes + x.minutes <= time &&
            a.cost + b.cost + x.cost <= cost &&
            ["Solo", "Duo", "Group"].some((who) =>
              [a, b, x].every((item) => matches(item, { ...f, who })),
            ),
        );
        if (c) return [a, b, c];
      }
    }
    return [];
  }
  if (mode === "Pick Three" || mode === "Pass & Play") {
    const unique = ranked.filter(
      (q, i) => ranked.findIndex((x) => x.family === q.family) === i,
    );
    return ranked.length < 3
      ? []
      : (unique.length >= 3 ? unique : ranked).slice(0, 3);
  }
  return ranked.slice(0, 1);
}
export function winner(votes: number[]) {
  const counts = [0, 1, 2].map((i) => votes.filter((x) => x === i).length);
  const best = counts.flatMap((n, i) => (n === Math.max(...counts) ? [i] : []));
  return best[Math.floor(Math.random() * best.length)];
}
export function stats(log: Entry[]) {
  const n = log.length,
    has = (test: (q: Quest) => boolean) => log.some((x) => test(x.q));
  return Object.entries({
    "First Detour": n > 0,
    "High Five": n >= 5,
    "Professional Time Waster": n >= 10,
    "Local Legend": n >= 25,
    "Century Club": n >= 100,
    "Zero Dollar Legend": has((q) => !q.cost),
    "Touch Grass": has((q) => q.place === "Outdoors"),
    "The Great Indoors": has((q) => q.place === "Home"),
    "Quick Draw": has((q) => q.minutes <= 5),
    "Long Haul": has((q) => q.minutes >= 60),
    "Certified Chaos": log.some((x) => !!x.twist),
    "Dear Diary": log.some((x) => !!x.note),
    Shutterbug: log.some((x) => !!x.photo),
    Explorer: new Set(log.map((x) => x.q.deck)).size >= 5,
    ...Object.fromEntries(
      [...vibes, ...modes].map((v) => [
        v + " badge",
        log.some((x) => x.q.vibe === v || x.mode === v),
      ]),
    ),
  });
}
const string = (x: unknown, n = 500) => typeof x === "string" && x.length <= n;
const number = (x: number) => Number.isSafeInteger(x) && x >= 0;
function quest(q: Quest) {
  return (
    q &&
    string(q.id) &&
    !!q.id &&
    string(q.family) &&
    string(q.deck) &&
    string(q.title, 120) &&
    q.title.trim() &&
    string(q.description) &&
    number(q.minutes) &&
    q.minutes >= 5 &&
    q.minutes <= 1440 &&
    number(q.cost) &&
    string(q.gear) &&
    typeof q.travel === "boolean" &&
    typeof q.seated === "boolean" &&
    [...people, "Friends"].includes(q.people) &&
    places.includes(q.place) &&
    energy.includes(q.energy) &&
    vibes.includes(q.vibe) &&
    categories.includes(q.category)
  );
}
export function restore(raw: string): State {
  const s: State = JSON.parse(raw);
  const a = s.active;
  if (
    s.version !== 1 ||
    !isThemeName(s.theme) ||
    !isAppearanceMode(s.appearance) ||
    Object.entries(initial).some(
      ([k, v]) =>
        typeof v === "boolean" && typeof s[k as keyof State] !== "boolean",
    ) ||
    (Object.keys(options) as Key[]).some(
      (k) => !options[k].includes(s.filters[k]),
    ) ||
    [s.filters.easy, s.filters.bare, s.filters.seated].some(
      (x) => typeof x !== "boolean",
    ) ||
    ![s.custom, s.saved, s.recent].every(
      (list) => Array.isArray(list) && list.every(quest),
    ) ||
    ![s.exclude, s.hidden, s.locks].every(
      (list) => Array.isArray(list) && list.every((x) => string(x)),
    ) ||
    !s.locks.every((k) => Object.hasOwn(options, k)) ||
    !Array.isArray(s.log) ||
    !s.log.every(
      (x) =>
        quest(x.q) &&
        number(x.date) &&
        x.date < 8640000000000000 &&
        string(x.note) &&
        string(x.twist) &&
        string(x.mode) &&
        string(x.photo, 5000000) &&
        (!x.photo ||
          /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x.photo)),
    ) ||
    (a !== null &&
      (!Array.isArray(a.cards) ||
        !a.cards.length ||
        !a.cards.every(quest) ||
        !number(a.step) ||
        a.step >= a.cards.length ||
        !number(a.end) ||
        !number(a.remaining) ||
        !string(a.twist) ||
        !modes.includes(a.mode)))
  )
    throw Error("Invalid backup");
  return s;
}
