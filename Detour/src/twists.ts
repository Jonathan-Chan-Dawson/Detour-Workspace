import type { Quest } from "./catalog";
// Base twists require no additional materials, travel, players or spending.
export const twists = `Give the mission a ridiculous code name.
Describe the result in exactly six words.
Invent a fake world record for this.
Make up a theme tune with only three notes.
Use the word “kumquat” somewhere.
Give yourself a completely unnecessary job title.
Imagine you're being watched by an extremely judgmental cat.
Invent a handshake for the finish line.
Begin with a countdown in a made-up language.
Give the first object you notice a starring role.
Deliver a halftime report in a dramatic whisper.
Choose one color as a lucky charm.
Tell the story backwards when you finish.
Pretend this is the final exam for a very unusual degree.
Find one thing to nominate for a lifetime achievement award.
Make a tiny prediction first. Check it at the end.
At the halfway point, invent a slogan that rhymes.
Announce the result using only questions.
Explain the mission without saying its title.
End with an eight-second standing ovation, sitting down.
Sneak a reference to your favorite movie into the story.
Imagine the whole adventure is happening on the moon.
Give a one-star review of the best part.
Give a five-star review of the worst part.
Make up three increasingly silly rules, then ignore them.
Count how many times you catch yourself smiling.
Choose a mascot and tell its origin story.
Give this a name that would fit on a cereal box.
Compose a tiny poem about the first thing that goes wrong.
Invent a fake sponsor for today’s adventure.
Narrate the finale like a sports commentator.
Treat the first minute like the opening of a mystery.
Choose a forbidden word for your commentary.
Imagine what someone a hundred years ago would think.
Pause halfway to name two things you hadn’t noticed.
Pitch the adventure as a new holiday.
Invent a signature sound effect for every success.
Open with a wildly overconfident prediction.
Choose a letter and describe the result with three words starting with it.
End by thanking one inanimate object.
Tell a bedtime-story version of what happened.
Give the whole experience a very fancy French-sounding name.
Pretend your future self commissioned this mission.
Make up a rival who is doing the exact same thing somewhere else.
Act out a silent replay of the best moment.
Summarize the mission in a fake newspaper headline.
Choose a secret side goal you can finish without leaving.
Add a ten-second intermission for imaginary commercials.
Rate the experience in units of soup.
Imagine the rules were written by a mischievous raccoon.
Compose the title of the sequel before you start.
Find the most cinematic moment and call “cut!”
Describe one detail as if it were priceless.
Come up with a plot twist for an imaginary audience.
Name this like an overly specific playlist.
Pretend a tiny orchestra is following you around.
Invent a trading card with three stats for this activity.
Make the first and last words of your recap the same.
Imagine the budget for a movie adaptation is one dollar.
Give one part of the mission a completely new verb.
Translate the instructions into a pirate’s vocabulary.
Choose an invisible trophy and describe it in detail.
Pretend this is episode 100 of your reality show.
Take a second to spot a pattern no one planned.
Add a secret password to unlock the last step.
Write an imaginary fortune cookie for your future self.
Pretend your commentary is being translated for aliens.
Include an unexpected cameo by an imaginary celebrity chef.
Give the adventure a weather forecast.
Make a list in your head of three alternate endings.
Describe the result using only food comparisons.
Choose one ordinary detail and turn it into a legend.
Tell a two-sentence horror story about a minor inconvenience.
Work a pun into the grand finale.
Invent an absurdly precise scoring system.
Give the nearest object a name and ask its opinion.
Pretend the last thirty seconds are in a silent film.
Start with a promise you can definitely keep.
Make a tiny award speech without using the letter S.
Explain why this deserves a commemorative postage stamp.
Name three things a beginner should know after trying this.
Use a different imaginary accent color for each step.
Compose a very short jingle for the least exciting part.
Describe the mission as a series of three imaginary emoji.
Choose a fictional character to be your imaginary coach.
Invent a harmless superstition before you begin.
Share one fun fact, even if it’s about yourself.
Predict the funniest possible outcome and compare it to reality.
Pretend there’s a documentary crew filming a rare event.
Give the result a restaurant-style menu description.
Imagine this is the first event at a very obscure Olympics.
Think of a tiny souvenir that could fit in a matchbox.
Pick a highlight to preserve in an imaginary time capsule.
Create a new unit of measurement for the amount of fun.
Include an imaginary slow-motion replay.
Say the title like a villain revealing their master plan.
Turn one step into an overly formal royal decree.
Invent an origin myth for the adventure.
Describe the mood as a paint color and give it a name.
Give a piece of useless advice to the next adventurer.`.split("\n");
export function twistFor(q: Quest, old = "") {
  const special: string[] = [];
  if (q.people === "Friends" || q.people === "Duo")
    special.push(
      "Trade roles halfway through.",
      "Appoint a secret judge.",
      "Let another player name the challenge.",
      "Each player invents one award for someone else.",
    );
  if (q.gear.includes("Paper"))
    special.push(
      "Illustrate the ending with your other hand.",
      "Draw a tiny logo for the mission.",
    );
  if (q.place === "Outdoors")
    special.push(
      "Find a natural mascot along the way.",
      "Spot three different shades of green.",
    );
  if (q.gear.includes("Phone"))
    special.push("Take a close-up of one object as a mysterious souvenir.");
  if (q.vibe === "Creative")
    special.push(
      "Give your work an absurd gallery price.",
      "Add one tiny detail that only you know about.",
    );
  const pool = (
    special.length > 1 && Math.random() < 0.5 ? special : twists
  ).filter((x) => x !== old);
  return pool[Math.floor(Math.random() * pool.length)];
}
