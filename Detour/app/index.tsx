import { useState, useRef, useEffect } from "react";
import {
  View,
  ScrollView,
  Pressable,
  useColorScheme,
  useWindowDimensions,
  Platform,
  BackHandler,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Animated, {
  ZoomIn,
  useReducedMotion,
  FadeInDown,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import {
  Dices,
  Compass,
  BookOpen,
  Settings2,
  SlidersHorizontal,
  ChevronDown,
  UsersRound,
  Heart,
  Shuffle,
  Zap,
  Layers,
  Route,
  Gift,
  Sparkles,
  RotateCw,
  WandSparkles,
  RadioTower,
  ArrowLeft,
  Pencil,
  Undo2,
  EyeOff,
  Play,
  Check,
  ChevronRight,
} from "lucide-react-native";
import { catalog, twistFor, type Quest } from "../src/catalog";
import {
  initial,
  eligible,
  restore,
  draw,
  modes,
  tips,
  type Entry,
  type State,
  type Run,
} from "../src/engine";
import { read, write, useSound } from "../src/device";
import { decode } from "../src/transfer";
import { themeVariants, resolveAppearanceMode } from "../src/palettes";
import { MachineArt, Stamp } from "../src/art";
import { T, B, Card, Colors, Sheet, row, wrap } from "../src/ui";
import { Passport, Explore, Journal, Editor, Tile, meta } from "../src/library";
import { Controls, Settings } from "../src/settings";
import { Invite, Vote, Active, Trio } from "../src/play";
const symbols = [Dices, Zap, Shuffle, Layers, UsersRound, Route, Gift];
type Deal = { cards: Quest[]; mode: string; twist: string };
function load() {
  try {
    const raw = read();
    return raw ? restore(raw) : initial;
  } catch {
    return null;
  }
}
export default function Home() {
  const [stored] = useState(load),
    [s, set] = useState<State>(stored || initial),
    [warn, say] = useState(
      stored ? "" : "Local data unavailable. Reset in Settings to save again.",
    ),
    [canSave, allow] = useState(!!stored);
  const [tab, select] = useState("Machine"),
    [sheet, panel] = useState(""),
    [mode, choose] = useState("Classic"),
    [deal, show] = useState<Deal | null>(null),
    [last, remember] = useState<Deal | null>(null),
    [entry, journal] = useState<Entry>(),
    [rolling, spin] = useState(false),
    [empty, error] = useState(""),
    [playing, play] = useState(!!s.active);
  const { width, height } = useWindowDimensions(),
    wide = width >= 860,
    small = width < 370;
  const scroll = useRef<ScrollView>(null),
    delay = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sound = useSound(),
    systemReduced = useReducedMotion(),
    reduced = s.reduced || systemReduced;
  const look = resolveAppearanceMode(s.appearance, useColorScheme()),
    c = themeVariants[s.theme][look];
  const f = s.filters,
    pool = [...catalog, ...s.custom],
    run = playing ? s.active : null,
    q = run ? run.cards[run.step] : deal?.cards[0];
  const { adventure } = useLocalSearchParams();
  function update(p: Partial<State>) {
    set((prev) => ({ ...prev, ...p }));
  }
  useEffect(() => {
    if (!canSave) return;
    try {
      write(JSON.stringify(s));
      queueMicrotask(() => say(""));
    } catch {
      queueMicrotask(() =>
        say("Storage full or unavailable. Export your data before closing."),
      );
    }
  }, [s, canSave]);
  useEffect(() => () => clearTimeout(delay.current), []);
  useEffect(() => {
    if (adventure === undefined) return;
    const timer = setTimeout(() => {
      clearTimeout(delay.current);
      spin(false);
      const data = decode(adventure);
      router.setParams({ adventure: undefined });
      if (data?.kind !== "detour") {
        error("This adventure link is invalid.");
        return;
      }
      const imported: Quest = {
        ...catalog[0],
        title: data.title,
        category: data.category,
        description: data.description,
        minutes: data.minutes,
        id: "import-" + Date.now(),
        family: "Squad Beacon",
        deck: "Beacon Classics",
        gear: "Check the invitation for supplies",
        people: "Friends",
      };
      show({ cards: [imported], mode: "Classic", twist: "" });
      select("Machine");
      play(false);
      panel("");
      remember(null);
    }, 0);
    return () => clearTimeout(timer);
  }, [adventure]);
  function top() {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  function nav(name: string) {
    clearTimeout(delay.current);
    spin(false);
    select(name);
    panel("");
    error("");
    top();
  }
  function home() {
    nav("Machine");
    show(null);
    play(false);
    remember(null);
  }
  useEffect(() => {
    const h = BackHandler.addEventListener("hardwareBackPress", () => {
      if (tab === "Machine" && !deal && !run && !rolling) return false;
      home();
      return true;
    });
    return () => h.remove();
  });
  function open(x: Quest) {
    nav("Machine");
    play(false);
    remember(null);
    show({ cards: [x], mode: "Classic", twist: "" });
  }
  function buzz() {
    if (s.haptics && Platform.OS !== "web")
      void Haptics.selectionAsync().catch(() => {});
  }
  function roll() {
    if (rolling) return;
    const source = s.customRoll ? pool : catalog;
    const cards = draw(
      source,
      deal?.cards.length === 1
        ? { ...s, recent: [deal.cards[0], ...s.recent] }
        : s,
      mode,
    );
    if (
      deal?.cards.length === 1 &&
      cards.length === 1 &&
      deal.cards[0].id === cards[0].id
    ) {
      error("Only this idea matches. Change a preference to see more.");
      top();
      return;
    }
    if (!cards.length) {
      error(
        (mode === "Adventure Chain"
          ? "A chain needs three different games in one setting within your total time and budget."
          : mode === "Pass & Play" || mode === "Pick Three"
            ? "This mode needs three matching ideas" +
              (mode === "Pass & Play" ? " and at least two players." : ".")
            : "No ideas match these preferences.") +
          " Try changing " +
          [
            f.time !== "Any" ? "time" : "",
            f.budget !== "Any" ? "budget" : "",
            f.place !== "Any" ? "setting" : "",
            f.who !== "Anyone" ? "group size" : "",
            f.vibe !== "Any" ? "vibe" : "",
            s.exclude.length ? "skipped decks" : "",
          ]
            .filter(Boolean)
            .join(", ")
            .replace(/^$/, "your filters") +
          ".",
      );
      top();
      return;
    }
    error("");
    remember(deal);
    show(null);
    spin(true);
    buzz();
    top();
    if (s.sound) sound();
    delay.current = setTimeout(
      () => {
        spin(false);
        buzz();
        show({
          cards,
          twist: mode === "Chaos" ? twistFor(cards[0]) : "",
          mode,
        });
        update({
          recent: [
            ...cards,
            ...s.recent.filter((x) => !cards.some((y) => x.id === y.id)),
          ].slice(0, 24),
        });
      },
      reduced ? 0 : s.fast ? 210 : 760,
    );
  }
  function start() {
    if (!deal) return;
    if (s.active) {
      panel("Adventure in progress");
      return;
    }
    begin(deal);
  }
  function begin(d: Deal) {
    update({
      active: { ...d, step: 0, end: 0, remaining: d.cards[0].minutes * 60000 },
    });
    play(true);
    show(null);
    remember(null);
    panel("");
    top();
  }
  function active(next: Run | null) {
    update({ active: next });
    if (!next) home();
  }
  function finish() {
    if (!q || !run) return;
    const e = {
      q,
      date: Date.now(),
      mode: run.mode,
      twist: run.twist,
      note: "",
      photo: "",
    };
    const step = run.step + 1,
      next = run.cards[step];
    update({
      log: [e, ...s.log],
      active: next
        ? { ...run, step, end: 0, remaining: next.minutes * 60000 }
        : null,
    });
    buzz();
    journal(e);
    panel("Stamp collected");
    if (!next) {
      select("Passport");
      play(false);
    }
    top();
  }
  const modeIndex = modes.indexOf(mode),
    Icon = symbols[modeIndex],
    saved = s.saved.some((x) => x.id === q?.id);
  const now = new Date(),
    day = Math.floor(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
    );
  const dailyPool = eligible(catalog, s, "Classic");
  const daily = dailyPool[(day * 137) % dailyPool.length];
  const prefs = [
    f.time === "Any" ? "Any time" : f.time + " min",
    f.budget === "Any"
      ? "Any budget"
      : f.budget === "0"
        ? "Free"
        : "$" + f.budget,
    f.vibe === "Any" ? "Any vibe" : f.vibe,
  ].join("  ·  ");
  const controls = () => {
    error("");
    panel("Preferences");
  };
  const invite = () => panel("Invite on Squad Beacon");
  const pick = (x: Quest) => {
    if (deal) {
      remember(deal);
      show({ ...deal, cards: [x] });
      top();
    }
  };
  const reroll = (
    <View style={wrap}>
      <B icon={RotateCw} label="Reroll" go={roll} />
      {last && (
        <B
          icon={Undo2}
          label="Undo"
          go={() => {
            show(last);
            remember(null);
            error("");
            top();
          }}
        />
      )}
      <B hidden icon={SlidersHorizontal} label="Preferences" go={controls} />
    </View>
  );
  const main = (
    <View style={{ flex: wide ? 1 : undefined, gap: 16 }}>
      <View style={{ gap: 7 }}>
        <T size={small ? 27 : 32} bold>
          What’s the move?
        </T>
        <T color={c.muted}>Make today a little less predictable.</T>
      </View>
      <View style={{ ...row, gap: 5 }}>
        {["Anyone", "Solo", "Duo", "Group"].map((v) => (
          <Pressable
            key={v}
            accessibilityRole="button"
            accessibilityLabel={v}
            accessibilityState={{ selected: f.who === v }}
            onPress={() => update({ filters: { ...f, who: v } })}
            style={{
              ...row,
              gap: 4,
              justifyContent: "center",
              flex: 1,
              minHeight: 41,
              borderRadius: 24,
              backgroundColor: f.who === v ? c.lime : c.white,
              borderColor: f.who === v ? c.green : c.line,
              borderWidth: 1,
            }}
          >
            <T size={13} bold color={f.who === v ? c.green : c.muted}>
              {v}
            </T>
          </Pressable>
        ))}
      </View>
      <View
        style={{
          backgroundColor: c.heroBg,
          borderRadius: 28,
          borderWidth: 1,
          borderColor: c.line,
          padding: 15,
          gap: 9,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose mode"
          onPress={() => panel("Choose mode")}
          style={{
            ...row,
            alignSelf: "center",
            minHeight: 40,
            borderRadius: 22,
            borderColor: c.heroAccent + "55",
            borderWidth: 1,
            paddingHorizontal: 15,
          }}
        >
          <Icon size={17} color={c.heroAccent} />
          <T size={14} bold color={c.heroText}>
            {mode}
          </T>
          <ChevronDown size={15} color={c.heroAccent} />
        </Pressable>
        <Animated.View
          key={mode}
          entering={reduced ? undefined : ZoomIn.duration(280)}
          style={{
            height: Math.max(148, Math.min(wide ? 265 : 216, height * 0.235)),
          }}
        >
          <MachineArt
            color={c.heroAccent}
            accent={look === "dark" ? c.secondary : "#bdb3ff"}
          />
        </Animated.View>
        <T center color={c.heroText} size={14}>
          {tips[modeIndex]}
        </T>
        <B solid icon={Sparkles} label="Surprise Me" go={roll} />
      </View>
      <B
        flat
        small={small}
        icon={SlidersHorizontal}
        label={small ? "Adjust preferences" : prefs}
        go={controls}
      />
    </View>
  );
  const extra = (
    <View style={{ gap: 14, flex: wide ? 0.82 : undefined }}>
      {s.active && (
        <B
          icon={Play}
          label={"Resume " + s.active.cards[s.active.step].title}
          go={() => {
            play(true);
            top();
          }}
        />
      )}
      {daily && (
        <Tile q={daily} label="Today’s adventure" go={() => open(daily)} />
      )}
      {wide && (
        <>
          <T cap color={c.muted}>
            Try a different way to play
          </T>
          {[3, 4, 6].map((i) => {
            const Symbol = symbols[i];
            return (
              <Card key={i} go={() => choose(modes[i])}>
                <View style={row}>
                  <Symbol color={c.green} />
                  <View style={{ flex: 1 }}>
                    <T bold>{modes[i]}</T>
                    <T size={14} color={c.muted}>
                      {tips[i]}
                    </T>
                  </View>
                  <ChevronRight color={c.muted} />
                </View>
              </Card>
            );
          })}
        </>
      )}
    </View>
  );

  const mystery = deal?.mode === "Mystery",
    soloCard = deal && q && (
      <Animated.View
        entering={reduced ? undefined : FadeInDown.duration(240)}
        key={q.id}
        style={{ gap: 14 }}
      >
        <Card>
          <View style={row}>
            <View style={{ flex: 1 }}>
              <T cap color={c.secondary}>
                {mystery ? "Mystery adventure" : q.deck}
              </T>
            </View>
            {!mystery && (
              <B
                hidden
                icon={Heart}
                selected={saved}
                label={saved ? "Unsave" : "Save"}
                go={() =>
                  update({
                    saved: saved
                      ? s.saved.filter((x) => x.id !== q.id)
                      : [q, ...s.saved],
                  })
                }
              />
            )}
          </View>
          <View style={{ alignSelf: "center" }}>
            <Stamp deck={mystery ? "" : q.deck} size={96} />
          </View>
          {!mystery && q.family !== q.title && (
            <T center cap color={c.green}>
              {q.family}
            </T>
          )}
          <T center size={26} bold>
            {mystery ? "Go in blind?" : q.title}
          </T>
          <T center bold color={c.muted}>
            {q.id.startsWith("import-")
              ? q.minutes + " min · Check costs with host"
              : meta(q)}
          </T>
          {!mystery && <T size={17}>{q.description}</T>}
          {!q.id.startsWith("import-") && (
            <T color={c.muted} size={14}>
              {q.people} · {q.energy} ·{" "}
              {q.seated ? "Seated option" : "Movement needed"}
              {q.travel ? " · Travel required" : ""}
            </T>
          )}
          {q.gear !== "None" && <T size={14}>Supplies · {q.gear}</T>}
          {!!deal.twist && (
            <Card tint>
              <T cap color={c.secondary}>
                Optional twist
              </T>
              <T bold>{deal.twist}</T>
              <B
                small
                label="Remove twist"
                go={() => show({ ...deal, twist: "" })}
              />
            </Card>
          )}
        </Card>
        <B
          solid
          icon={Play}
          label={mystery ? "Reveal adventure" : "Let’s do it!"}
          go={start}
        />
        {!mystery && (
          <>
            <View style={row}>
              <B
                flex
                icon={WandSparkles}
                label={deal.twist ? "New twist" : "Add a twist"}
                go={() => {
                  buzz();
                  show({ ...deal, twist: twistFor(q, deal.twist) });
                }}
              />
              <B icon={Pencil} label="Edit" go={() => panel("Edit idea")} />
            </View>
            <B
              icon={RadioTower}
              flat
              label="Invite on Squad Beacon"
              go={invite}
            />
          </>
        )}
        {reroll}
        <B
          icon={EyeOff}
          flat
          small
          label="Hide from future rolls"
          go={() => {
            update({ hidden: [...s.hidden, q.id] });
            home();
          }}
        />
      </Animated.View>
    );
  const page =
    tab === "Explore" ? (
      <Explore
        s={s}
        pool={pool}
        open={open}
        add={() => panel("Create an adventure")}
      />
    ) : tab === "Passport" ? (
      <Passport
        s={s}
        open={open}
        journal={(e) => {
          journal(e);
          panel("Edit memory");
        }}
      />
    ) : run ? (
      <Active
        key={run.step}
        run={run}
        set={active}
        finish={finish}
        invite={invite}
      />
    ) : rolling ? (
      <Rolling reduced={reduced} />
    ) : !deal ? (
      <View
        style={{ gap: wide ? 32 : 6, flexDirection: wide ? "row" : "column" }}
      >
        {main}
        {extra}
      </View>
    ) : deal.cards.length === 1 ? (
      soloCard
    ) : (
      <>
        {deal.mode === "Pass & Play" ? (
          <Vote cards={deal.cards} pick={pick} />
        ) : (
          <Trio
            cards={deal.cards}
            chain={deal.mode === "Adventure Chain"}
            pick={pick}
            start={start}
          />
        )}
        {reroll}
      </>
    );
  const back = tab === "Machine" && !!(deal || run || rolling);
  const close = () => panel("");
  return (
    <Colors.Provider value={c}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <StatusBar style={look === "dark" ? "light" : "dark"} />
        <View
          style={{
            ...row,
            width: "100%",
            maxWidth: wide ? 1000 : 590,
            alignSelf: "center",
            paddingHorizontal: small ? 12 : 20,
            paddingVertical: 8,
          }}
        >
          {back ? (
            <B hidden label="Back" icon={ArrowLeft} go={home} />
          ) : (
            <View
              style={{
                width: 38,
                height: 38,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 13,
                backgroundColor: c.green,
                transform: [{ rotate: "-8deg" }],
              }}
            >
              <Dices size={24} color={c.onPrimary} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <T size={23} bold>
              Detour
            </T>
          </View>
          <B
            hidden
            icon={Settings2}
            label="Settings"
            go={() => panel("Settings")}
          />
        </View>
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: small ? 12 : 20,
            width: "100%",
            maxWidth: wide && tab === "Machine" && !deal && !run ? 1000 : 590,
            alignSelf: "center",
            paddingTop: wide ? 28 : 9,
            paddingBottom: 34,
            gap: 14,
          }}
        >
          {!!warn && <T color={c.red}>{warn}</T>}
          {!!empty && (
            <Card>
              <T>{empty}</T>
              <B label="Adjust preferences" go={controls} />
            </Card>
          )}
          {page}
        </ScrollView>
        <View
          style={{
            backgroundColor: c.white,
            borderTopColor: c.line,
            borderTopWidth: 1,
          }}
        >
          <View
            style={{
              ...row,
              maxWidth: 570,
              width: "100%",
              alignSelf: "center",
            }}
          >
            {["Machine", "Explore", "Passport"].map((v, i) => {
              const Symbol = [Dices, Compass, BookOpen][i],
                fg = tab === v ? c.green : c.muted;
              return (
                <Pressable
                  key={v}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: tab === v }}
                  onPress={() => nav(v)}
                  style={{
                    alignItems: "center",
                    flex: 1,
                    gap: 3,
                    paddingVertical: 10,
                  }}
                >
                  <Symbol size={22} color={fg} />
                  <T size={12} bold color={fg}>
                    {v}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </View>
        {!!sheet && (
          <Sheet key={sheet} title={sheet} close={close}>
            {sheet === "Settings" ? (
              <Settings
                s={s}
                update={update}
                controls={controls}
                reset={() => {
                  allow(true);
                  home();
                }}
              />
            ) : sheet === "Preferences" ? (
              <Controls
                s={s}
                update={update}
                names={[...new Set(pool.map((x) => x.deck))]}
                done={close}
              />
            ) : sheet === "Choose mode" ? (
              modes.map((name, i) => {
                const Symbol = symbols[i];
                return (
                  <Card
                    key={name}
                    label={name}
                    tint={mode === name}
                    go={() => {
                      choose(name);
                      error("");
                      close();
                    }}
                  >
                    <View style={row}>
                      <Symbol color={c.secondary} />
                      <View style={{ flex: 1 }}>
                        <T bold>{name}</T>
                        <T color={c.muted} size={14}>
                          {tips[i]}
                        </T>
                      </View>
                      {mode === name && <Check color={c.secondary} />}
                    </View>
                  </Card>
                );
              })
            ) : sheet === "Create an adventure" ? (
              <Editor
                save={(x) => {
                  update({ custom: [x, ...s.custom] });
                  open(x);
                }}
              />
            ) : sheet === "Edit idea" && deal ? (
              <Editor
                source={q}
                save={(x) => {
                  show({ ...deal, cards: [x] });
                  if (saved)
                    update({
                      saved: s.saved.map((a) => (a.id === x.id ? x : a)),
                    });
                  close();
                }}
              />
            ) : sheet === "Invite on Squad Beacon" && q ? (
              <Invite
                q={q}
                ping={s.ping}
                twist={run?.twist || deal?.twist || ""}
              />
            ) : sheet === "Adventure in progress" && deal ? (
              <>
                <T>
                  Starting this will end the current adventure without a stamp.
                </T>
                <B label="Replace adventure" go={() => begin(deal)} />
                <B
                  label="Resume current"
                  go={() => {
                    show(null);
                    play(true);
                    close();
                  }}
                />
              </>
            ) : entry ? (
              <Journal
                entry={entry}
                save={(e) => {
                  update({
                    log: s.log.map((x) => (x.date === e.date ? e : x)),
                  });
                  close();
                }}
              />
            ) : null}
          </Sheet>
        )}
      </SafeAreaView>
    </Colors.Provider>
  );
}
function Rolling({ reduced }: { reduced: boolean }) {
  const [i, tick] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => tick((x) => x + 1), 90);
    return () => clearInterval(id);
  }, [reduced]);
  return (
    <View style={{ alignItems: "center", paddingVertical: 80, gap: 20 }}>
      <Animated.View
        key={i}
        entering={reduced ? undefined : ZoomIn.duration(85)}
        style={{ transform: [{ rotate: i * 35 + "deg" }] }}
      >
        {i % 2 ? (
          <Stamp deck={catalog[(i * 30) % catalog.length].deck} size={120} />
        ) : (
          <Dices size={120} color="#f0b434" />
        )}
      </Animated.View>
      <T bold size={22}>
        Rolling…
      </T>
    </View>
  );
}
