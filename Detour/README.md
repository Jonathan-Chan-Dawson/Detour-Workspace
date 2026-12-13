# Detour

A local-first Expo app for finding something fun to do, solo or together. No sign-in or API keys are needed. The first screen opens on the machine. Choose who is playing, tap the mode above the die, or roll immediately.

## Run locally

Use Node 24 and npm. From this directory run `npm ci`, then `npm run web` for a development server. Run `npm run android` with Android tooling or `npm run ios` on macOS with Xcode for native builds. Custom app schemes need installed builds.

For the offline web app run `npm run build`, then `npm run preview` and open [Detour](http://127.0.0.1:4187). Serve the contents of dist at the origin root with HTTPS or localhost. Allow the first online load to finish so the service worker can cache the app. It caches static assets only. Close open tabs to let a newer version activate.

## Play

- The die's mode control switches between Classic, Quick Fix, Chaos, Pick Three, Pass & Play, Adventure Chain and Mystery. Swipe or tap a card in Pick Three. Pass & Play uses one screen and keeps previous votes hidden.
- Machine choices persist between rolls. Locks preserve individual choices when resetting. Budget is per person, in dollars. Free activities may use things you already own. Walking assumes a suitable nearby setting. Detour never looks up your location, routes or local prices.
- A chain fits three different games into your activity budget and time. Allow extra travel time when needed. Timers are optional and continue while the app is closed. Choose Back to leave a running activity and Resume on the machine to return.
- Explore includes 12 themed decks with five different briefs per game, Beacon Classics, and your own decks. Create a deck by giving a new adventure a new deck name. The weekly Passport goal resets each Monday in local time.
- Settings stores local preferences. Scheduled reminders are optional on mobile. Copy JSON backup before clearing browser or app storage. Photos are part of your local data and the backup. Browser storage and the clipboard have size limits. Smaller journal photos work best.

## Connect Squad Beacon

Install the updated Squad Beacon and Detour on the same device. In Detour open an idea, tap Invite on Squad Beacon, then choose Create Beacon or Ask friends. Review the idea in Squad Beacon and tap the appropriate editor button. Add recipients, location and time there. Nothing posts automatically. The machine in Squad Beacon also offers Open in Detour. With no app installed, use Copy invitation or Share.

The v1 transfer contract lives in src/transfer.ts and Squad Beacon's spontaneity folder. Keep the two small modules in sync when changing the contract. It uses the adventure query parameter with a URL-encoded JSON value on squadbeacon://spontaneity and detour://. Only the action, title, description with any twist, category, duration and version travel. Do not put private details in the idea because links can be visible in device or browser history. This handoff does not synchronize accounts, existing published events, contacts or invitations.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and `npm run browser`. Browser tests use Chrome on Windows and Playwright Chromium elsewhere. Run `npx expo export -p android -p ios --output-dir dist-native` to verify native bundling. Regenerate the illustrated icons and sound with `node scripts/art.cjs`.

Before distributing native builds, check the following on physical iOS and Android devices.

- Open both apps cold and warm in each direction, including a signed-out Squad Beacon session. Verify edited text, twists and duration. Back out without publishing. Repeat with a missing app, a malformed link, an account switch and an unrelated open draft.
- Check each appearance in large text, with screen reader and reduced motion. Try a roll with sound and haptics on, then off.
- Finish an adventure in airplane mode, attach a photo, restart and verify the entry. Restore a backup. Verify erase, reminder permission denial and rescheduling, quiet evenings and timer resume.
