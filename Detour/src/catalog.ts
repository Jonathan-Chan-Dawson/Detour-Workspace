import { rows, decks } from "./decks";
import { sideQuests } from "./original";
import type { Category } from "./transfer";
export { decks };
export type Quest = {
  id: string;
  family: string;
  deck: string;
  title: string;
  description: string;
  minutes: number;
  cost: number;
  people: string;
  place: string;
  energy: string;
  vibe: string;
  gear: string;
  seated: boolean;
  category: Category;
  travel: boolean;
};
export const people = ["Anyone", "Solo", "Duo", "Group"];
export const places = ["Home", "Indoors", "Outdoors", "Online"];
export const vibes = [
  "Chill",
  "Adventurous",
  "Chaotic",
  "Creative",
  "Competitive",
  "Romantic",
  "Productive",
];
export const energy = ["Relaxed", "Moderate", "Active"];
export function categoryFor(v: string): Category {
  return v === "Creative"
    ? "Creative"
    : v === "Competitive"
      ? "Gaming"
      : v === "Productive"
        ? "Study"
        : "Social";
}
const games = rows.flatMap((group, d) =>
  group.split("\n").flatMap((line, g) => {
    const [minutes, place, vibe, gear, game, brief, ...prompts] =
      line.split("|");
    const walk = /walk|route/i.test(brief);
    return prompts.map((prompt, p): Quest => ({
      id: "q" + d + "-" + g + "-" + p,
      family: game,
      deck: decks[d],
      title: prompt[0].toUpperCase() + prompt.slice(1),
      description: brief.replace("@", prompt),
      minutes: +minutes,
      cost: 0,
      place,
      gear,
      vibe,
      category: categoryFor(vibe),
      travel: place === "Outdoors",
      people:
        d === 4
          ? "Duo"
          : d === 10 || /Take turns|Exam roulette/.test(game + brief)
            ? "Friends"
            : "Anyone",
      energy:
        walk ||
        /Build|put away|return five|chore|Beat the clock|Tomorrow’s favor|Style an outfit|Collect five photos/.test(
          brief + game,
        )
          ? "Moderate"
          : "Relaxed",
      seated:
        !walk &&
        !/Build|put away|return five|chore|Beat the clock|Tomorrow’s favor|Style an outfit|Collect five photos|opening credits/i.test(
          brief + game,
        ),
    }));
  }),
);
const originals = sideQuests.map((q): Quest => {
  const outdoor =
    q.vibe === "Outdoors" ||
    q.activity === "Outdoors" ||
    ["pickup", "badminton", "photo-walk"].includes(q.id);
  const active = q.category === "Fitness";
  return {
    id: q.id,
    family: q.title,
    deck: "Beacon Classics",
    title: q.title,
    description: q.description,
    category: q.category,
    minutes: q.minutes,
    cost:
      q.id === "mini-golf"
        ? 15
        : q.activity === "Food & Drink"
          ? q.id.includes("coffee")
            ? 5
            : 15
          : 0,
    gear:
      (
        {
          cards: "Playing cards",
          chess: "Chess set",
          book: "Books",
          playlist: "Phone",
          photos: "Phone",
          sketch: "Paper and pen",
          bike: "Bikes",
          picnic: "Snacks and blanket",
          coffee: "Coffee or tea",
          pizza: "Pizza",
          movie: "Screen and a movie",
          tea: "Tea selection",
          puzzles: "A puzzle",
          dessert: "Dessert to share",
          brunch: "Breakfast food",
          "ping-pong": "Table, ball and paddles",
          pickup: "Basketball and hoop",
          badminton: "Rackets and shuttlecock",
          wordplay: "Paper and pens",
          "party-game": "Multiplayer game",
          frisbee: "Flying disc",
          "guess-song": "Phone",
          "speed-stack": "Reusable cups",
          "mini-golf": "Mini golf course",
          pictionary: "Paper and pens",
          study: "Study materials",
          planning: "Calendar",
          build: "Laptop",
          "peer-review": "A draft",
          flashcards: "Study cards",
          tidy: "A space to organize",
          "meal-prep": "Ingredients and containers",
          debug: "Laptop",
          library: "Study materials",
          "photo-walk": "Camera",
          story: "Paper and pen",
          collage: "Scraps and glue",
          music: "None",
          comic: "Paper and pen",
          cook: "Pantry ingredients",
          poetry: "Paper and pen",
          bracelet: "String or beads",
          album: "Paper and pen",
          video: "Camera",
          "board-game": "Paper, pen and small tokens",
          "outside-coffee": "Coffee or tea",
          "nature-sketch": "Paper and pencil",
          "outdoor-reading": "Books",
        } as Record<string, string>
      )[q.id] || "None",
    travel:
      outdoor || ["mini-golf", "library", "ping-pong", "brunch"].includes(q.id),
    place: outdoor ? "Outdoors" : "Indoors",
    energy: active ? "Active" : outdoor ? "Moderate" : "Relaxed",
    people: "Friends",
    vibe: outdoor ? "Adventurous" : q.vibe,
    seated:
      !outdoor &&
      !active &&
      !["tidy", "cook", "meal-prep", "speed-stack", "video"].includes(q.id),
  };
});
export const catalog: Quest[] = [
  ...games,
  ...originals,
  {
    ...games[0],
    id: "food5",
    title: "The $5 Food Critic Challenge",
    family: "Food critics",
    cost: 5,
    minutes: 45,
    people: "Friends",
    place: "Indoors",
    travel: true,
    energy: "Moderate",
    seated: false,
    gear: "Snacks",
    vibe: "Competitive",
    category: "Social",
    description:
      "Everyone spends up to $5 on a snack. Compare bites and award the most unexpectedly delicious find.",
    deck: decks[10],
  },
];
export { twists, twistFor } from "./twists";
