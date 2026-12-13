import type { State } from "./engine";
export function read() {
  return localStorage.getItem("detour.v1");
}
export function write(raw: string) {
  localStorage.setItem("detour.v1", raw);
}
export const reminders = false;
export async function schedule(_s: State) {}
export function useSound() {
  return () => {
    const audio = new Audio(require("../assets/chime.wav"));
    void audio.play().catch(() => {});
  };
}
