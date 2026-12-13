import { useState } from "react";
import { Image, View } from "react-native";
import {
  ChevronRight,
  Plus,
  ArrowLeft,
  Trophy,
  Camera,
  Check,
} from "lucide-react-native";
import * as Picker from "expo-image-picker";
import { Stamp } from "./art";
import { categoryFor, places, energy, vibes, type Quest } from "./catalog";
import { matches, stats, type Entry } from "./engine";
import { T, Card, B, Field, Toggle, Choices, useC, row, wrap } from "./ui";
import type { Props } from "./settings";
export function price(q: Quest) {
  return q.cost ? "Up to $" + q.cost : "Free";
}
export function meta(q: Quest) {
  if (q.id.startsWith("import-")) return q.minutes + " min  ·  Squad Beacon";
  return q.minutes + " min  ·  " + price(q) + "  ·  " + q.place;
}
export function Tile({
  q,
  go,
  label,
}: {
  q: Quest;
  go: () => void;
  label?: string;
}) {
  const c = useC();
  return (
    <Card go={go} label={q.title}>
      <View style={row}>
        <Stamp deck={q.deck} size={53} />
        <View style={{ flex: 1, gap: 3 }}>
          {label && (
            <T cap color={c.secondary}>
              {label}
            </T>
          )}
          <T size={17} bold>
            {label === "Today’s adventure" ? q.family : q.title}
          </T>
          <T size={13} color={c.muted}>
            {meta(q)}
          </T>
        </View>
        <ChevronRight color={c.muted} size={17} />
      </View>
    </Card>
  );
}
type Open = { open: (q: Quest) => void };
export function Explore({
  pool,
  s,
  open,
  add,
}: { pool: Quest[]; add: () => void } & Pick<Props, "s"> & Open) {
  const [search, find] = useState(""),
    [deck, choose] = useState(""),
    [filter, set] = useState(false),
    [limit, more] = useState(12);
  const c = useC(),
    list = pool.filter(
      (q) =>
        (!filter ||
          (matches(q, s.filters) &&
            !s.exclude.includes(q.deck) &&
            !s.hidden.includes(q.id))) &&
        (!deck || deck === q.deck) &&
        [q.deck, q.title, q.description, q.vibe, q.family]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    );
  return (
    <>
      <T bold size={30}>
        Explore
      </T>
      <Field
        label="Search ideas, vibes or decks"
        value={search}
        change={find}
      />
      <Toggle label="Use machine filters" value={filter} change={set} />
      <B icon={Plus} label="Create an adventure" go={add} />
      {deck && (
        <B flat icon={ArrowLeft} label="All decks" go={() => choose("")} />
      )}
      <T cap color={c.muted}>
        {deck || (!search ? "Adventure decks" : "Results")} · {list.length}{" "}
        ideas
      </T>
      {!list.length && (
        <Card>
          <T>Try a different search or turn off machine filters.</T>
        </Card>
      )}
      {deck || search ? (
        <>
          {list.slice(0, limit).map((q) => (
            <Tile
              key={q.id}
              label={q.family === q.title ? q.deck : q.family}
              q={q}
              go={() => open(q)}
            />
          ))}
          {limit < list.length && (
            <B label="More ideas" go={() => more(limit + 12)} />
          )}
        </>
      ) : (
        <View
          style={{
            ...wrap,
            alignItems: "stretch",
            justifyContent: "space-between",
          }}
        >
          {[...new Set(list.map((q) => q.deck))].map((n) => (
            <View key={n} style={{ width: "48%", marginBottom: 5 }}>
              <Card go={() => choose(n)} label={n}>
                <Stamp deck={n} />
                <T bold size={17}>
                  {n}
                </T>
                <T color={c.muted}>
                  {list.filter((q) => q.deck === n).length} ideas
                </T>
              </Card>
            </View>
          ))}
        </View>
      )}
    </>
  );
}
export function Editor({
  source,
  save,
}: {
  source?: Quest;
  save: (q: Quest) => void;
}) {
  const [q, set] = useState<Quest>(
    () =>
      source || {
        id: "custom-" + Date.now(),
        title: "",
        family: "",
        description: "",
        gear: "None",
        deck: "My adventures",
        people: "Anyone",
        place: "Home",
        minutes: 15,
        cost: 0,
        vibe: "Chill",
        energy: "Relaxed",
        travel: false,
        seated: true,
        category: "Social",
      },
  );
  return (
    <>
      <Field
        label="Title"
        value={q.title}
        change={(title) => set({ ...q, title })}
      />
      <Field
        label="How to play"
        value={q.description}
        multi
        max={500}
        change={(description) => set({ ...q, description })}
      />
      {!source && (
        <>
          <T bold>Deck name</T>
          <Field
            label="Deck name"
            value={q.deck}
            max={40}
            change={(deck) => set({ ...q, deck })}
          />
          <T bold>Supplies</T>
          <Field
            label="Supplies"
            value={q.gear}
            change={(gear) => set({ ...q, gear })}
          />
          <T bold>Minutes</T>
          <Choices
            values={["5", "15", "30", "60", "120"]}
            value={String(q.minutes)}
            change={(v) => set({ ...q, minutes: +v })}
          />
          <T bold>Budget in dollars</T>
          <Choices
            values={["0", "5", "15"]}
            value={String(q.cost)}
            change={(v) => set({ ...q, cost: +v })}
          />
          {(["people", "place", "vibe", "energy"] as const).map((k) => (
            <View key={k} style={{ gap: 7 }}>
              <T cap>{k}</T>
              <Choices
                values={
                  {
                    people: ["Anyone", "Solo", "Duo", "Group"],
                    place: places,
                    vibe: vibes,
                    energy,
                  }[k]
                }
                value={q[k]}
                change={(v) => set({ ...q, [k]: v })}
              />
            </View>
          ))}
          <Toggle
            label="Requires travel"
            value={q.travel}
            change={(travel) => set({ ...q, travel })}
          />
          <Toggle
            label="Can play seated"
            value={q.seated}
            change={(seated) => set({ ...q, seated })}
          />
        </>
      )}
      <B
        label={source ? "Apply edits" : "Save adventure"}
        solid
        disabled={
          ![q.deck, q.title, q.description, q.gear].every((x) => x.trim())
        }
        go={() =>
          save({
            ...q,
            title: q.title.trim(),
            deck: q.deck.trim(),
            family: q.family || q.title.trim(),
            category: source ? q.category : categoryFor(q.vibe),
          })
        }
      />
    </>
  );
}
export function Journal({
  entry,
  save,
}: {
  entry: Entry;
  save: (e: Entry) => void;
}) {
  const [note, set] = useState(entry.note),
    [photo, put] = useState(entry.photo),
    [error, say] = useState("");
  async function pick() {
    try {
      const result = await Picker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.35,
        base64: true,
      });
      if (result.canceled) return;
      const data = result.assets[0].base64;
      if (!data || data.length > 2000000) throw Error();
      put("data:image/jpeg;base64," + data);
      say("");
    } catch {
      say("Try a smaller photo under 1.5 MB.");
    }
  }
  return (
    <>
      <T bold size={21}>
        {entry.q.title}
      </T>
      <T>Stamp collected! Add a memory or leave it here.</T>
      <Field label="What happened?" multi max={500} value={note} change={set} />
      {photo && (
        <Image
          source={{ uri: photo }}
          style={{ width: "100%", height: 220, borderRadius: 16 }}
        />
      )}
      {!!error && <T>{error}</T>}
      <B
        icon={Camera}
        label={photo ? "Remove photo" : "Add photo"}
        go={photo ? () => put("") : pick}
      />
      <B
        solid
        icon={Check}
        label="Save memory"
        go={() => save({ ...entry, note, photo })}
      />
    </>
  );
}
export function Passport({
  s,
  open,
  journal,
}: { journal: (e: Entry) => void } & Pick<Props, "s"> & Open) {
  const [tab, pick] = useState("Journal"),
    c = useC(),
    badges = stats(s.log),
    earned = badges.filter((x) => x[1]).length;
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const count = new Set(
    s.log.filter((e) => e.date >= +monday).map((e) => e.q.deck),
  ).size;
  return (
    <>
      <T bold size={30}>
        Passport
      </T>
      <Card tint>
        <View style={row}>
          <Stamp deck={s.log[0]?.q.deck || ""} size={74} />
          <View style={{ flex: 1 }}>
            <T bold size={23}>
              {s.log.length} stamps
            </T>
            <T>
              {earned} badges · {s.saved.length} saved
            </T>
          </View>
        </View>
        <T bold>Weekly challenge · {Math.min(count, 3)}/3 decks</T>
        <T>
          {count >= 3
            ? "Complete! A well-traveled passport."
            : "Finish adventures from three decks by Sunday."}
        </T>
      </Card>
      <Choices
        values={["Journal", "Saved", "Badges", "Recent"]}
        value={tab}
        change={pick}
      />
      {tab === "Badges" ? (
        badges.map(([label, ok]) => (
          <View key={label} style={row}>
            <Trophy color={ok ? c.green : c.muted} size={19} />
            <T color={ok ? c.green : c.muted}>
              {label}
              {ok ? "  ✓" : ""}
            </T>
          </View>
        ))
      ) : tab === "Journal" ? (
        s.log.length ? (
          s.log.map((e) => (
            <Card key={e.date}>
              <View style={row}>
                <Stamp deck={e.q.deck} />
                <View style={{ flex: 1 }}>
                  <T cap color={c.secondary}>
                    {new Date(e.date).toLocaleDateString()}
                  </T>
                  <T bold size={18}>
                    {e.q.title}
                  </T>
                </View>
              </View>
              {!!e.note && <T>{e.note}</T>}
              {!!e.photo && (
                <Image
                  source={{ uri: e.photo }}
                  style={{ width: "100%", height: 180, borderRadius: 12 }}
                />
              )}
              <View style={wrap}>
                <B small label="Replay" go={() => open(e.q)} />
                <B small label="Edit memory" go={() => journal(e)} />
              </View>
            </Card>
          ))
        ) : (
          <Card>
            <T>Finish your first adventure to collect a stamp here.</T>
          </Card>
        )
      ) : (
        <>
          {(tab === "Saved" ? s.saved : s.recent).map((q) => (
            <Tile key={q.id} q={q} go={() => open(q)} />
          ))}
          {!(tab === "Saved" ? s.saved : s.recent).length && (
            <T>
              {tab === "Saved"
                ? "Tap the heart on any idea to save it."
                : "Roll your first adventure to get started."}
            </T>
          )}
        </>
      )}
    </>
  );
}
