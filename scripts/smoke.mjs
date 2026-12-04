import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const executablePath =
  process.env.PLAYWRIGHT_CHROME_PATH ??
  [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((candidate) => existsSync(candidate));

if (!executablePath) {
  throw new Error(
    "No Chrome or Edge browser found. Set PLAYWRIGHT_CHROME_PATH.",
  );
}

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await context.newPage();
const consoleErrors = [];
const pageErrors = [];

page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => pageErrors.push(error.message));

function log(step) {
  console.log(`✓ ${step}`);
}

async function go(path) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.locator("body").waitFor();
}

async function navLink(label) {
  return page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: label, exact: true });
}

async function assertNoHorizontalOverflow(label) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  assert.ok(
    metrics.scrollWidth <= metrics.clientWidth + 1,
    `${label} has horizontal overflow: ${JSON.stringify(metrics)}`,
  );
}

try {
  await go("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });

  assert.equal(
    await page.getByText("Independent MVP prototype", { exact: false }).count(),
    1,
  );
  await page.getByRole("heading", { name: "Hello, Ananya.", exact: true }).waitFor({ state: "visible" });
  await page.getByText("Because you booked AC service").waitFor();
  await page.getByText("Weekly Home Quest").waitFor();
  await assertNoHorizontalOverflow("Home");

  const navLabels = await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link")
    .allTextContents();
  assert.equal(navLabels.length, 5);
  for (const label of [
    "Home",
    "My Services",
    "Explore",
    "Reminders",
    "Profile",
  ]) {
    assert.ok(navLabels.some((item) => item.includes(label)), `Missing ${label}`);
  }
  assert.ok(!navLabels.some((item) => item.includes("Quest")));
  log("Home, disclosure, five-tab navigation and recommendations render");

  // Customer switch + persistence
  await (await navLink("Profile")).click();
  await page.getByText("Switch demo customer").waitFor();
  await page.getByRole("radio", { name: /Rohan Mehta/ }).click();
  await page.getByRole("heading", { name: "Rohan Mehta" }).waitFor();
  await (await navLink("Home")).click();
  await page.getByText("Hello, Rohan.").waitFor();
  await page.getByText("Because you booked deep cleaning").waitFor();
  await page.getByText(/pest control on 8 Mar 2026/).waitFor();
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText("Hello, Rohan.").waitFor();
  log("Customer switching updates home content and persists after reload");

  // Switch back to Ananya for the main journey.
  await (await navLink("Profile")).click();
  await page.getByRole("radio", { name: /Ananya Sharma/ }).click();
  await page.getByRole("heading", { name: "Ananya Sharma" }).waitFor();

  // Recommendation deep-link opens the detail sheet.
  await (await navLink("Home")).click();
  await page.getByRole("link", { name: /Appliance Repair/ }).first().click();
  const serviceDialog = page.getByRole("dialog");
  await serviceDialog.waitFor();
  await serviceDialog
    .getByRole("heading", { name: "Appliance Repair" })
    .waitFor();
  log("Recommendation opens an explained service detail sheet");

  // Add, edit, complete/undo, dismiss/restore a reminder.
  await serviceDialog.getByRole("link", { name: "Add reminder" }).click();
  const reminderDialog = page.getByRole("dialog");
  await reminderDialog.getByRole("heading", { name: "Add a reminder" }).waitFor();
  await reminderDialog
    .getByPlaceholder("e.g. Check the AC filter")
    .fill("Test appliance care check");
  await reminderDialog.locator('input[type="date"]').fill("2027-04-01");
  await reminderDialog.getByRole("button", { name: "Add reminder" }).click();
  await reminderDialog.waitFor({ state: "hidden" });
  await page.getByText("Test appliance care check").waitFor();

  let testReminder = page
    .locator("article")
    .filter({ hasText: "Test appliance care check" });
  await testReminder
    .getByRole("button", { name: "Edit Test appliance care check" })
    .click();
  await page
    .getByRole("dialog")
    .getByPlaceholder("e.g. Check the AC filter")
    .fill("Test appliance care check updated");
  await page.getByRole("dialog").getByRole("button", { name: "Save changes" }).click();
  await page.getByText("Test appliance care check updated").waitFor();

  testReminder = page
    .locator("article")
    .filter({ hasText: "Test appliance care check updated" });
  await testReminder.getByRole("button", { name: "Mark done" }).click();
  await page.getByText("Reminder marked complete.").waitFor();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await page.getByText("Test appliance care check updated").waitFor();

  testReminder = page
    .locator("article")
    .filter({ hasText: "Test appliance care check updated" });
  await testReminder
    .getByRole("button", { name: "Dismiss Test appliance care check updated" })
    .click();
  await page.getByText("Reminder dismissed.").waitFor();
  await page.getByRole("button", { name: /Dismissed/ }).click();
  await page.getByText("Test appliance care check updated").waitFor();
  await page
    .locator("article")
    .filter({ hasText: "Test appliance care check updated" })
    .getByRole("button", { name: "Restore" })
    .click();
  await page.getByText("Reminder restored.").waitFor();
  log("Reminder add, edit, complete/undo and dismiss/restore all work");

  // Explore search and category filtering.
  await (await navLink("Explore")).click();
  const search = page.getByLabel("Search services");
  await search.fill("zzzz");
  await page.getByText("No demo services match").waitFor();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("button", { name: "Cleaning", exact: true }).click();
  await page.getByText("Full Home Deep Cleaning").waitFor();
  await page.getByRole("button", { name: "All", exact: true }).click();
  log("Explore search, empty state, clear and category filters work");

  // Feedback submission, persisted submitted view and editing.
  await (await navLink("My Services")).click();
  const acService = page
    .locator("article")
    .filter({ hasText: "AC Service & Repair" });
  await acService.getByRole("link", { name: "Share feedback" }).click();
  await page.getByRole("heading", { name: "Service Feedback" }).waitFor();
  await page.getByRole("radio", { name: "4 out of 5 stars" }).click();
  await page.getByRole("button", { name: "On time" }).click();
  await page
    .getByPlaceholder("Share what stood out or what could be better...")
    .fill("Clear explanation and a careful service visit.");
  await page.getByRole("button", { name: "Submit feedback" }).click();

  // Confirmation appears only after successful submission.
  await page
    .getByRole("heading", { name: "Thank you for your feedback" })
    .waitFor();
  await page.getByRole("link", { name: "Back to Home", exact: true }).waitFor();
  await page
    .getByRole("link", { name: "View My Services", exact: true })
    .waitFor();

  // Persisted submitted view survives reload.
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText("Your submitted feedback").waitFor();
  await page.getByText("Clear explanation and a careful service visit.").waitFor();

  // Edit feedback flow.
  await page.getByRole("button", { name: "Edit feedback" }).click();
  await page.getByRole("radio", { name: "2 out of 5 stars" }).click();
  await page.getByRole("button", { name: "Submit feedback" }).click();
  await page
    .getByRole("heading", { name: "Thank you for your feedback" })
    .waitFor();

  // Edited rating persists.
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText("Your submitted feedback").waitFor();
  await page.getByText("2/5").waitFor();
  log("Feedback submits, persists, and can be edited without rating incentives");

  // Home Quest quiz and remaining activities.
  // Bottom navigation is intentionally hidden on feedback routes.
  await go("/");
  await page.getByRole("link", { name: /Weekly Home Quest/ }).click();
  await page.getByRole("heading", { name: "Home Quest" }).waitFor();
  await page.getByRole("radio", { name: /Keeping the indoor filter clear/ }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByText("Correct", { exact: true }).waitFor();
  await page.getByRole("button", { name: "Next question" }).click();
  await page.getByRole("radio", { name: /A dusty indoor filter/ }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  await page
    .getByRole("radio", {
      name: /Switch it off and arrange a professional inspection/,
    })
    .click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Finish quiz" }).click();
  await page.getByText("You scored 3 out of 3", { exact: true }).waitFor({ state: "visible" });
  await page.getByRole("button", { name: "Review answers" }).click();
  await page
    .getByText("Answer: Keeping the indoor filter clear")
    .waitFor();
  await page.getByRole("button", { name: "Hide answers" }).click();
  await page.getByRole("button", { name: "Mark as explored" }).click();
  await page.getByText("Explored this week").waitFor();
  await page.getByRole("heading", { name: "Seasonal tip" }).waitFor();
  const saveTip = page.getByRole("button", { name: "Save this seasonal tip" });
  if (await saveTip.count()) await saveTip.click();
  await page.getByText("Week complete").waitFor();
  log("Home Quest quiz, feedback explanations, activities, progress and badges work");

  // Preference toggle changes Home.
  await (await navLink("Profile")).click();
  const seasonalSwitch = page.getByRole("switch", {
    name: "Seasonal tips on Home",
  });
  assert.equal(await seasonalSwitch.getAttribute("aria-checked"), "true");
  await seasonalSwitch.click();
  assert.equal(await seasonalSwitch.getAttribute("aria-checked"), "false");
  await (await navLink("Home")).click();
  assert.equal(await page.getByText("A short winter airing").count(), 0);
  log("Profile preference immediately changes the Home screen");

  // Reset demo data.
  await (await navLink("Profile")).click();
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await page.getByText("Demo data restored to its starting state.").waitFor();
  await page.getByRole("heading", { name: "Ananya Sharma" }).waitFor();
  await (await navLink("Home")).click();
  await page.getByText("Hello, Ananya.").waitFor();
  log("Demo reset restores the starting customer and state");

  // Mobile layout across every screen.
  await page.setViewportSize({ width: 360, height: 800 });
  for (const [label, path] of [
    ["Home", "/"],
    ["My Services", "/services"],
    ["Explore", "/explore"],
    ["Reminders", "/reminders"],
    ["Home Quest", "/quest"],
    ["Profile", "/profile"],
    ["Feedback", "/feedback/bk-ananya-ac"],
  ]) {
    await go(path);
    await assertNoHorizontalOverflow(`${label} at 360px`);
  }
  log("All seven screens fit a 360px mobile viewport without overflow");

  // Desktop layout.
  await page.setViewportSize({ width: 1280, height: 900 });
  await go("/");
  await assertNoHorizontalOverflow("Home desktop");
  const appWidth = await page.evaluate(() => {
    const main = document.querySelector("main");
    return main ? main.parentElement.getBoundingClientRect().width : 0;
  });
  assert.equal(Math.round(appWidth), 500);
  log("Desktop layout is centered at the intended app width without overflow");

  assert.deepEqual(pageErrors, []);
  assert.deepEqual(
    consoleErrors.filter(
      (message) =>
        !message.includes("Download the React DevTools") &&
        !message.includes("favicon"),
    ),
    [],
  );
  log("No page errors or console errors during the smoke journey");
} finally {
  await browser.close();
}
