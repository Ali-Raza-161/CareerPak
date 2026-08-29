import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE = "http://localhost:3000";
const DEMO_DIR = path.join(process.cwd(), "demo");
const USER_EMAIL = "mr.aliraza161.9l@gmail.com";
const ADMIN_EMAIL = "admin@careerpak.pk";
const PASSWORD = "12345678";

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function caption(page, text) {
  await page.evaluate((t) => {
    let el = document.getElementById("cp-demo-cap");
    if (!el) {
      el = document.createElement("div");
      el.id = "cp-demo-cap";
      Object.assign(el.style, {
        position: "fixed",
        left: "20px",
        bottom: "20px",
        zIndex: "2147483647",
        background: "#0f172a",
        color: "#fff",
        padding: "10px 18px",
        borderRadius: "12px",
        font: '600 15px "Plus Jakarta Sans", system-ui, sans-serif',
        boxShadow: "0 8px 24px rgba(15,23,42,0.35)",
        pointerEvents: "none",
        maxWidth: "70%",
      });
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, text);
}

async function hideDevtools(page) {
  await page.addStyleTag({
    content: `nextjs-portal, [data-next-mark-loading], #__next-build-watcher { display: none !important; }`,
  });
}

async function login(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await hideDevtools(page);
  await page.locator('input[type="email"]').fill("");
  await page.locator('input[type="email"]').pressSequentially(email, { delay: 35 });
  await page.locator('input[type="password"]').pressSequentially(PASSWORD, { delay: 30 });
  await sleep(400);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 15000 });
  await hideDevtools(page);
}

async function main() {
  fs.mkdirSync(DEMO_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: DEMO_DIR, size: { width: 1280, height: 720 } },
    locale: "en-PK",
  });
  const page = await context.newPage();

  const thumbPath = path.join(process.cwd(), "careerpak-thumbnail.png");
  const thumbData = fs.readFileSync(thumbPath).toString("base64");
  await page.setContent(
    `<!doctype html><html><body style="margin:0;background:#05070d;height:100vh;overflow:hidden">
      <img alt="" src="data:image/png;base64,${thumbData}" style="width:100%;height:100%;object-fit:cover;display:block" />
    </body></html>`,
  );
  await sleep(3500);

  await page.goto(BASE, { waitUntil: "networkidle" });
  await hideDevtools(page);
  await caption(page, "CareerPak — Pakistan’s job portal");
  await sleep(2200);
  await page.mouse.wheel(0, 500);
  await sleep(1200);
  await page.mouse.wheel(0, 500);
  await sleep(1000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await sleep(800);

  await caption(page, "Browse jobs across Pakistan");
  await page.goto(`${BASE}/jobs`, { waitUntil: "networkidle" });
  await hideDevtools(page);
  await sleep(2200);

  await caption(page, "Open a job listing");
  const jobLink = page.locator('article a[href*="/jobs/"]').first();
  if (await jobLink.count()) {
    await jobLink.click();
  } else {
    await page.goto(`${BASE}/jobs/software-engineer-lahore`, { waitUntil: "networkidle" });
  }
  await page.waitForURL("**/jobs/**");
  await hideDevtools(page);
  await sleep(2500);

  await caption(page, "User login — Ali Raza (job seeker)");
  await login(page, USER_EMAIL);
  await caption(page, "Seeker dashboard — applications, CV matches, profile");
  await sleep(2500);

  await caption(page, "Profile builder");
  await page.getByRole("link", { name: "Profile", exact: true }).first().click();
  await sleep(2000);

  await caption(page, "Printable resume");
  await page.getByRole("link", { name: "Resume", exact: true }).first().click();
  await sleep(2200);

  await caption(page, "Track applications");
  await page.getByRole("link", { name: "Applications", exact: true }).first().click();
  await sleep(2200);

  await caption(page, "Job alerts");
  await page.getByRole("link", { name: "Job alerts", exact: true }).first().click();
  await sleep(1800);

  await caption(page, "Notifications");
  const bell = page.getByRole("button", { name: "Notifications" });
  if (await bell.count()) {
    await bell.first().click();
    await sleep(1800);
  }

  await caption(page, "Log out — now the admin side");
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL((url) => url.pathname === "/" || url.pathname === "/login");
  await sleep(800);

  await caption(page, "Admin login");
  await login(page, ADMIN_EMAIL);
  await caption(page, "Admin analytics — users, jobs, applications");
  await sleep(2800);

  await caption(page, "Manage users");
  await page.getByRole("link", { name: "Users", exact: true }).first().click();
  await sleep(2200);

  await caption(page, "Job moderation");
  await page.getByRole("link", { name: "Jobs", exact: true }).first().click();
  await sleep(2200);

  await caption(page, "Verified companies");
  await page.getByRole("link", { name: "Companies", exact: true }).first().click();
  await sleep(2000);

  await caption(page, "Reports queue");
  await page.getByRole("link", { name: "Reports", exact: true }).first().click();
  await sleep(1800);

  await caption(page, "Site announcements");
  await page.getByRole("link", { name: "Announcements", exact: true }).first().click();
  await sleep(2000);

  await caption(page, "CareerPak — user and admin walkthrough complete");
  await sleep(2200);

  const video = page.video();
  await context.close();
  await browser.close();

  if (video) {
    const raw = await video.path();
    const dest = path.join(process.cwd(), "CareerPak-user-admin.webm");
    fs.renameSync(raw, dest);
    console.log("VIDEO_OK", dest);
  } else {
    console.error("VIDEO_MISSING");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
