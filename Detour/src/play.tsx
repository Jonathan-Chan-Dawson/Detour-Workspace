import { useEffect, useState } from "react";
import { View, Linking, Share, Platform, PanResponder } from "react-native";
import {
  Copy,
  Flag,
  Zap,
  Share2,
  Play,
  Pause,
  Check,
  ArrowRight,
} from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import { type Quest } from "./catalog";
import { type Run, winner } from "./engine";
import { transferURL } from "./transfer";
import { Stamp } from "./art";
import { meta, Tile } from "./library";
import { T, B, Card, useC, row, wrap, Choices } from "./ui";
export function Invite({
  q,
  twist,
  ping,
}: {
  q: Quest;
  twist: string;
  ping: boolean;
}) {
  const [message, say] = useState(""),
    description = [q.description, twist].filter(Boolean).join("\n\n"),
    text = q.title + "\n" + description + "\n" + meta(q);
  async function send(kind: "beacon" | "ping") {
    try {
      await Linking.openURL(
        transferURL({
          v: 1,
          kind,
          title: q.title,
          description,
          minutes: q.minutes,
          category: q.category,
        }),
      );
      say("If Squad Beacon didn’t open, copy the invitation below.");
    } catch {
      say("Couldn’t open Squad Beacon. Copy or share the invitation instead.");
    }
  }
  return (
    <>
      <Card>
        <T bold>{q.title}</T>
        <T>{description}</T>
        <T>{meta(q)}</T>
      </Card>
      <T>
        Opens an editable draft. Only the idea, category and duration go to
        Squad Beacon.
      </T>
      {description.length > 500 && (
        <T>Remove the twist or shorten the idea to fit 500 characters.</T>
      )}
      {[ping, !ping].map((p, i) => (
        <B
          key={i}
          icon={p ? Zap : Flag}
          solid={!i}
          disabled={description.length > 500}
          label={p ? "Ask friends (Ping)" : "Create Beacon"}
          go={() => send(p ? "ping" : "beacon")}
        />
      ))}
      <B
        icon={Copy}
        label="Copy invitation"
        go={async () => {
          try {
            await Clipboard.setStringAsync(text);
            say("Invitation copied.");
          } catch {
            say("Clipboard unavailable.");
          }
        }}
      />
      {(Platform.OS !== "web" || typeof navigator.share === "function") && (
        <B
          label="Share"
          icon={Share2}
          go={async () => {
            try {
              if (Platform.OS === "web") await navigator.share({ text });
              else await Share.share({ message: text });
            } catch {
              say("Share dismissed.");
            }
          }}
        />
      )}
      {!!message && <T>{message}</T>}
    </>
  );
}
export function Vote({
  cards,
  pick,
}: {
  cards: Quest[];
  pick: (q: Quest) => void;
}) {
  const [n, set] = useState("3"),
    [votes, record] = useState<number[]>([]),
    [ready, reveal] = useState(false);
  return (
    <>
      <T bold size={24}>
        Pass & Play
      </T>
      {!ready ? (
        <>
          {!votes.length && (
            <>
              <T>How many voters?</T>
              <Choices
                value={n}
                values={["2", "3", "4", "5", "6", "7", "8"]}
                change={set}
              />
            </>
          )}
          <T>
            Hand the phone to player {votes.length + 1} of {n}. Their vote stays
            private.
          </T>
          <B label="Ready to vote" solid go={() => reveal(true)} />
        </>
      ) : (
        <>
          <T>Tap your choice. Ties go to a random draw.</T>
          {cards.map((q, i) => (
            <Card
              key={q.id}
              go={() => {
                const next = [...votes, i];
                if (next.length === +n) pick(cards[winner(next)]);
                else {
                  record(next);
                  reveal(false);
                }
              }}
            >
              <T bold>{q.title}</T>
              <T>{q.description}</T>
              <T>{meta(q)}</T>
            </Card>
          ))}
        </>
      )}
    </>
  );
}
export function Active({
  run,
  set,
  finish,
  invite,
}: {
  run: Run;
  set: (run: Run | null) => void;
  finish: () => void;
  invite: () => void;
}) {
  const c = useC(),
    [now, tick] = useState(Date.now),
    [stop, ask] = useState(false),
    q = run.cards[run.step],
    remaining = run.end ? Math.max(0, run.end - now) : run.remaining;
  useEffect(() => {
    if (!run.end) return;
    const id = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(id);
  }, [run.end]);
  const sec = Math.ceil(remaining / 1000),
    steps = q.description.split(/(?<=[.!?])\s+/);
  const [shown, show] = useState(1);
  return (
    <>
      <T cap color={c.secondary}>
        {run.mode} · {run.step + 1} of {run.cards.length}
      </T>
      <Card>
        <View style={row}>
          <Stamp deck={q.deck} />
          <View style={{ flex: 1 }}>
            <T size={22} bold>
              {q.title}
            </T>
            <T color={c.muted}>{meta(q)}</T>
          </View>
        </View>
        {steps
          .slice(0, run.mode === "Mystery" ? shown : steps.length)
          .map((step, i) => (
            <T key={i} size={17}>
              {i + 1}. {step}
            </T>
          ))}
        {run.mode === "Mystery" && shown < steps.length && (
          <B label="Reveal next step" go={() => show(shown + 1)} />
        )}
        {!!run.twist && <T color={c.secondary}>{run.twist}</T>}
        <T center bold size={36}>
          {sec
            ? Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0")
            : "Time’s up!"}
        </T>
        <View style={wrap}>
          {sec > 0 && (
            <B
              label={run.end ? "Pause" : "Start timer"}
              icon={run.end ? Pause : Play}
              go={() => {
                tick(Date.now());
                set({
                  ...run,
                  end: run.end ? 0 : Date.now() + remaining,
                  remaining,
                });
              }}
            />
          )}
          <B
            label="Reset timer"
            flat
            go={() => set({ ...run, end: 0, remaining: q.minutes * 60000 })}
          />
        </View>
      </Card>
      <B
        solid
        icon={Check}
        label={
          run.step === run.cards.length - 1
            ? "Finish adventure"
            : "Complete this stop"
        }
        go={finish}
      />
      <B label="Invite on Squad Beacon" go={invite} />
      {stop ? (
        <>
          <T>End without collecting a stamp?</T>
          <B label="End adventure" go={() => set(null)} />
          <B label="Keep playing" go={() => ask(false)} />
        </>
      ) : (
        <B flat label="Leave adventure" go={() => ask(true)} />
      )}
    </>
  );
}
export function Trio({
  cards,
  chain,
  pick,
  start,
}: {
  cards: Quest[];
  chain: boolean;
  pick: (q: Quest) => void;
  start: () => void;
}) {
  const [focus, move] = useState(0),
    q = cards[focus];
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) > 42) move((i) => (i + (g.dx < 0 ? 1 : 2)) % 3);
    },
  });
  return chain ? (
    <>
      <T size={23} bold>
        Adventure Chain
      </T>
      <T>
        {cards.reduce((n, x) => n + x.minutes, 0)} minutes · Up to $
        {cards.reduce((n, x) => n + x.cost, 0)} per person
      </T>
      {cards.map((x, i) => (
        <Card key={x.id}>
          <T bold>
            {i + 1}. {x.title}
          </T>
          <T>{x.description}</T>
          <T>
            {meta(x)} · {x.gear}
          </T>
        </Card>
      ))}
      <B label="Start chain" solid go={start} />
    </>
  ) : (
    <>
      <T bold size={24}>
        Pick Three
      </T>
      <View {...swipe.panHandlers} style={{ gap: 10 }}>
        {cards.map((x, i) => (
          <Tile
            key={x.id}
            q={x}
            go={() => move(i)}
            label={i === focus ? "Your pick" : undefined}
          />
        ))}
        <T>{q.description}</T>
      </View>
      <B
        label="Pick for me"
        go={() => pick(cards[Math.floor(Math.random() * 3)])}
      />
      <B solid icon={ArrowRight} label="Choose this one" go={() => pick(q)} />
    </>
  );
}
