import { useState } from "react";
import { View, Pressable, Platform } from "react-native";
import { Check, Lock, LockOpen, Copy } from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import { themeNames, themeVariants, type AppearanceMode } from "./palettes";
import {
  defaults,
  options,
  initial,
  restore,
  type Key,
  type State,
} from "./engine";
import { reminders, schedule } from "./device";
import { T, B, Card, Field, Toggle, Choices, useC, row, wrap } from "./ui";
export type Props = { s: State; update: (p: Partial<State>) => void };
export function flip<T>(arr: T[], v: T) {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}
export function Controls({
  s,
  update,
  names,
  done,
}: { names: string[]; done: () => void } & Props) {
  const c = useC(),
    f = s.filters;
  return (
    <>
      <T color={c.muted}>
        Choices stay between rolls. Lock your favorites to keep them through a
        reset.
      </T>
      {(Object.keys(options) as Key[]).map((k) => (
        <View key={k} style={{ gap: 6 }}>
          <View style={{ ...row, justifyContent: "space-between" }}>
            <T bold>
              {
                {
                  who: "Who’s playing?",
                  time: "Minutes available",
                  budget: "Max spend per person",
                  place: "Setting",
                  vibe: "Vibe",
                  energy: "Energy",
                  travel: "Travel",
                }[k]
              }
            </T>
            <B
              hidden
              flat
              small
              selected={s.locks.includes(k)}
              icon={s.locks.includes(k) ? Lock : LockOpen}
              label={"Lock " + k}
              go={() => update({ locks: flip(s.locks, k) })}
            />
          </View>
          <View style={wrap}>
            {options[k].map((v) => (
              <B
                key={v}
                label={
                  k === "budget" && v !== "Any"
                    ? v === "0"
                      ? "Free"
                      : "$" + v
                    : v
                }
                small
                selected={v === f[k]}
                go={() => update({ filters: { ...f, [k]: v } })}
              />
            ))}
          </View>
        </View>
      ))}
      <Card>
        {(["seated", "easy", "bare"] as const).map((k) => (
          <Toggle
            key={k}
            label={
              {
                seated: "Seated activities",
                easy: "Low effort",
                bare: "No supplies",
              }[k]
            }
            value={f[k]}
            change={(v) => update({ filters: { ...f, [k]: v } })}
          />
        ))}
      </Card>
      <T bold>Skip these decks</T>
      <View style={wrap}>
        {names.map((n) => (
          <B
            small
            key={n}
            label={n}
            selected={s.exclude.includes(n)}
            go={() => update({ exclude: flip(s.exclude, n) })}
          />
        ))}
      </View>
      <B label="Done" solid go={done} />
      <B
        label="Reset unlocked preferences"
        go={() => {
          const filters = { ...defaults };
          for (const k of s.locks) filters[k] = f[k];
          update({ filters, exclude: [] });
        }}
      />
      <B
        label="Reset everything here"
        flat
        go={() =>
          update({ filters: defaults, locks: [], exclude: [], hidden: [] })
        }
      />
    </>
  );
}
export function Settings({
  s,
  update,
  controls,
  reset,
}: Props & { controls: () => void; reset: () => void }) {
  const [search, find] = useState(""),
    [backup, setBackup] = useState(""),
    [confirm, ask] = useState(""),
    [message, say] = useState("");
  const c = useC(),
    show = (keys: string) =>
      keys.toLowerCase().includes(search.trim().toLowerCase());
  function toggle(
    k:
      | "sound"
      | "haptics"
      | "reduced"
      | "fast"
      | "personal"
      | "ping"
      | "daily"
      | "weekly"
      | "quiet"
      | "customRoll",
    label: string,
  ) {
    return (
      <Toggle
        value={s[k]}
        label={label}
        change={async (v) => {
          const next = { ...s, [k]: v };
          if (["daily", "weekly", "quiet"].includes(k)) {
            try {
              await schedule(next);
            } catch {
              say("Check notification permission in device settings.");
              return;
            }
          }
          update({ [k]: v });
        }}
      />
    );
  }
  async function apply() {
    try {
      const next = confirm === "Erase" ? initial : restore(backup);
      await schedule(next);
      update(next);
      reset();
    } catch {
      say(
        "Could not restore. Check the backup format and reminder permissions.",
      );
    }
    ask("");
  }
  return (
    <>
      <Field label="Search settings" value={search} change={find} />
      {!!message && <T color={c.secondary}>{message}</T>}
      {show(
        "appearance dark light system theme palette " + themeNames.join(" "),
      ) && (
        <Card>
          <T bold size={19}>
            Appearance
          </T>
          <Choices
            values={["system", "light", "dark"]}
            value={s.appearance}
            change={(v) => update({ appearance: v as AppearanceMode })}
          />
          <View style={wrap}>
            {themeNames.map((name) => (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityLabel={name}
                accessibilityState={{ selected: name === s.theme }}
                onPress={() => update({ theme: name })}
                style={{
                  width: "48%",
                  padding: 8,
                  gap: 6,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor: name === s.theme ? c.green : c.line,
                }}
              >
                <View
                  style={{
                    ...row,
                    gap: 0,
                    borderRadius: 9,
                    overflow: "hidden",
                  }}
                >
                  {Object.values(themeVariants[name]).map((p) => (
                    <View
                      key={p.bg}
                      style={{
                        ...row,
                        gap: 3,
                        backgroundColor: p.bg,
                        flex: 1,
                        padding: 9,
                      }}
                    >
                      {[p.green, p.secondary].map((x) => (
                        <View
                          key={x}
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: 8,
                            backgroundColor: x,
                          }}
                        />
                      ))}
                    </View>
                  ))}
                </View>
                <View style={{ ...row, gap: 3 }}>
                  <T bold size={13}>
                    {name}
                  </T>
                  {s.theme === name && <Check size={14} color={c.green} />}
                </View>
              </Pressable>
            ))}
          </View>
        </Card>
      )}
      {show(
        "machine defaults controls budget time group filters custom decks",
      ) && (
        <Card>
          <T bold size={19}>
            Machine defaults
          </T>
          <B label="Adjust preferences" go={controls} />
          {toggle("customRoll", "Roll my own adventures")}
        </Card>
      )}
      {show("sound haptics motion reveal speed feedback vibration") && (
        <Card>
          <T bold size={19}>
            Sounds & feedback
          </T>
          {toggle("sound", "Reveal chime")}
          {Platform.OS !== "web" && toggle("haptics", "Haptics")}
          {toggle("fast", "Fast reveal")}
          {toggle("reduced", "Reduce motion")}
        </Card>
      )}
      {show("notifications reminders quiet hours daily weekly") && (
        <Card>
          <T bold size={19}>
            Notifications
          </T>
          {reminders ? (
            <>
              {toggle("daily", "Daily adventure")}
              {toggle("weekly", "Monday challenge")}
              {toggle("quiet", "Quiet evenings")}
              <T color={c.muted}>
                Reminders start at {s.quiet ? "noon" : "7 pm"} local time. Quiet
                evenings move them to midday.
              </T>
            </>
          ) : (
            <T>Scheduled reminders are available in the mobile app.</T>
          )}
        </Card>
      )}
      {show("squad beacon ping connect invite") && (
        <Card>
          <T bold size={19}>
            Squad Beacon
          </T>
          <T>
            Install both apps on one phone. Choose Invite on any adventure to
            review a draft in Squad Beacon. You decide who sees it there.
          </T>
          {toggle("ping", "Show Ping first")}
        </Card>
      )}
      {show(
        "privacy data personal export restore backup delete erase hidden",
      ) && (
        <Card>
          <T bold size={19}>
            Privacy & data
          </T>
          <T color={c.muted}>
            Your journal, photos and settings stay on this device. Backups
            include photos and private notes. Keep copies somewhere private.
          </T>
          {toggle("personal", "Personalize rolls")}
          <B
            label={"Unhide ideas (" + s.hidden.length + ")"}
            go={() => update({ hidden: [] })}
          />
          <B
            label="Copy JSON backup"
            icon={Copy}
            go={async () => {
              try {
                await Clipboard.setStringAsync(JSON.stringify(s));
                say("Backup copied.");
              } catch {
                say("Clipboard unavailable.");
              }
            }}
          />
          <Field
            label="Paste backup JSON"
            value={backup}
            multi
            max={16000000}
            change={setBackup}
          />
          <B
            label="Restore backup"
            disabled={!backup}
            go={() => ask("Restore")}
          />
          <B label="Erase local data" go={() => ask("Erase")} />
          {!!confirm && (
            <>
              <T color={c.red}>
                {confirm === "Erase"
                  ? "Delete all local data?"
                  : "Replace all local data with this backup?"}
              </T>
              <B label={"Confirm " + confirm} go={apply} />
              <B label="Cancel" go={() => ask("")} />
            </>
          )}
        </Card>
      )}
      {show("help tips machine") && (
        <Card>
          <T bold size={19}>
            Help & tips
          </T>
          <T>
            Choose a mode above the die. Reroll an idea, or keep it and swap the
            twist. Start a quest to earn a passport stamp. Explore ignores
            machine filters unless you turn them on.
          </T>
        </Card>
      )}
    </>
  );
}
