import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
page.setDefaultTimeout(8000);
const logs = [];
page.on("pageerror", (e) => logs.push(e.message));
const base = "http://127.0.0.1:3000",
  id = Date.now(),
  email = "ui-" + id + "@serenity-test.example",
  pwd = "ExamplePass" + id;
const visit = (route) => page.goto(base + route, { waitUntil: "networkidle" });
try {
  await visit("/");
  await page.getByRole("button", { name: "Next retreat image" }).click();
  await expect(page.locator(".hero-img")).toHaveAttribute(
    "alt",
    "The quiet garden",
  );
  await page
    .getByRole("link", { name: "Explore Programs", exact: true })
    .click();
  await expect(page.locator(".program-card")).toHaveCount(8);
  await page.getByRole("button", { name: "Breathwork", exact: true }).click();
  await expect(page.locator(".program-card")).toHaveCount(1);
  await visit("/member");
  await page.getByRole("button", { name: "Register", exact: true }).click();
  await page.getByLabel("Full name").fill("Preview Test");
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password").fill(pwd);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(
    page.getByText("Upcoming sessions", { exact: true }),
  ).toBeVisible({ timeout: 12000 });
  await page
    .locator(".dashboard-actions")
    .getByRole("button", { name: "Book a Session" })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Program", { exact: true }).selectOption("breath");
  await dialog
    .getByLabel("Preferred date")
    .fill(new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10));
  await dialog.getByText("11:00 am", { exact: true }).click();
  await dialog.getByLabel("Participants").selectOption("2");
  await dialog.getByRole("button", { name: "Continue" }).click();
  await dialog.getByLabel("Phone number").fill("202-555-0142");
  await dialog.getByRole("button", { name: "Confirm booking" }).click();
  await expect(dialog.getByText("Your session is booked.")).toBeVisible({
    timeout: 10000,
  });
  const ref = await dialog.locator("code").innerText();
  await dialog.getByRole("link", { name: "View my bookings" }).click();
  await expect(
    page.getByRole("heading", { name: "Breathing Awareness" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Breathing Awareness" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await page.getByRole("button", { name: "Yes, cancel" }).click();
  await expect(
    page.getByText("Your booking has been cancelled."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(base + "/");
  await visit("/member");
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password").fill(pwd);
  await page
    .locator("form")
    .getByRole("button", { name: "Sign in", exact: true })
    .click();
  await expect(page.getByText("Confirmed · Ref " + ref)).toHaveCount(0);
  await expect(page.getByText("Cancelled · Ref " + ref)).toBeVisible();
  await visit("/instructors");
  await page.getByRole("link", { name: "Contact Maya" }).click();
  await expect(page.getByLabel("Recipient")).toHaveValue("maya");
  await page.getByLabel("Full name").fill("Preview Test");
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page
    .getByLabel("Your message")
    .fill("Sample test message about the beginner session.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(
    page.getByText("Your message has been saved in the demo centre inbox."),
  ).toBeVisible();
  await page.getByLabel("Newsletter email address").fill(email);
  await page.getByRole("button", { name: "Subscribe to newsletter" }).click();
  await expect(
    page.getByText("You’re on the demo newsletter list."),
  ).toBeVisible();
  await visit("/gallery");
  await page.getByRole("button", { name: "Nature", exact: true }).click();
  await expect(page.locator(".gallery-grid button")).toHaveCount(2);
  await page.locator(".gallery-grid button").first().click();
  await page.getByRole("button", { name: "Next gallery image" }).click();
  await expect(page.getByRole("dialog")).toContainText("Still water at dusk");
  await page.keyboard.press("Escape");
  for (const w of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: 840 });
    for (const url of [
      "/",
      "/programs",
      "/about",
      "/instructors",
      "/gallery",
      "/contact",
      "/member",
    ]) {
      await visit(url);
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        )
      )
        throw new Error("Overflow at " + w + " " + url);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .locator(".mobile-nav")
    .getByRole("link", { name: "Programs", exact: true })
    .click();
  await expect(page).toHaveURL(/programs$/);
  console.log(
    "Passed registration, booking, cancellation, sign-in, contact, newsletter, gallery, filters, 35 viewport checks and mobile menu.",
    logs,
  );
} catch (e) {
  console.log(await page.locator("body").innerText());
  throw e;
} finally {
  await browser.close();
}
