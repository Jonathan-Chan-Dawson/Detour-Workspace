import { test, expect } from "@playwright/test";
test("incoming ideas and offline restart", async ({ page, context }) => {
  const idea = {
    v: 1,
    title: "Photo exchange",
    description: "Find five colors.",
    category: "Creative",
    minutes: 30,
    kind: "detour",
  };
  await page.goto("/?adventure=" + encodeURIComponent(JSON.stringify(idea)));
  await expect(page.getByText(idea.title)).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("button", { name: "Surprise Me" })).toBeVisible();
  await page.getByRole("button", { name: "Solo" }).click();
  await page.getByRole("button", { name: "Surprise Me" }).click();
  await expect(page.getByRole("button", { name: "Add a twist" })).toBeVisible();
});
test("roll, customize, save, resume and finish", async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto("/");
  const b = (name: string) => page.getByRole("button", { name, exact: true });
  for (const width of [320, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(b("Surprise Me")).toBeVisible({ timeout: 8000 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: "test-results/home-" + width + ".png",
      fullPage: true,
    });
  }
  await b("Surprise Me").click();
  await b("Add a twist").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "test-results/reveal.png" });
  await b("Save").click();
  await b("Invite on Squad Beacon").click();
  await expect(b("Create Beacon")).toBeVisible();
  await b("Close").click();
  await b("Let’s do it!").click();
  await b("Start timer").click();
  await page.reload();
  await b("Pause").click();
  await b("Finish adventure").click();
  await page.getByLabel("What happened?").fill("A fine afternoon");
  await b("Save memory").click();
  await expect(page.getByText("A fine afternoon")).toBeVisible();
});
test("modes", async ({ page }) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click({ timeout: 6000 });
  await page.goto("/");
  for (const m of [
    "Quick Fix",
    "Pick Three",
    "Chaos",
    "Pass & Play",
    "Mystery",
    "Adventure Chain",
  ]) {
    await click("Choose mode");
    await click(m);
    await click("Surprise Me");
    if (m === "Pick Three") await click("Choose this one");
    if (m === "Pass & Play") {
      await click("2");
      for (let i = 0; i < 2; i++) {
        await click("Ready to vote");
        await page
          .getByText("Tap your choice.", { exact: false })
          .locator("..")
          .getByRole("button")
          .first()
          .click();
      }
    }
    if (m === "Adventure Chain") await click("Start chain");
    else await click(m === "Mystery" ? "Reveal adventure" : "Let’s do it!");
    await click("Leave adventure");
    await click("End adventure");
  }
});
test("settings and custom decks", async ({ page }) => {
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click({ timeout: 6000 });
  await click("Settings");
  await page.screenshot({ path: "test-results/settings.png" });
  await click("Aurora");
  await click("light");
  await click("Close");
  await page.getByRole("tab", { name: "Explore" }).click();
  await page.screenshot({ path: "test-results/explore.png" });
  await click("Create an adventure");
  await page.getByLabel("Title", { exact: true }).fill("Delightful discovery");
  await page.getByLabel("How to play").fill("Find the missing key.");
  await click("Save adventure");
  await expect(page.getByText("Delightful discovery")).toBeVisible();
  await page.reload();
  await page.getByRole("tab", { name: "Explore" }).click();
  await click("My adventures");
  await click("Delightful discovery");
});
