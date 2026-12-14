import { test, expect } from "@playwright/test";

test("links and shared layout survive direct requests", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto("/");
  await expect(page.getByRole("searchbox")).toBeDisabled();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await page.screenshot({
    path: "test-results/" + info.project.name + ".png",
    fullPage: true,
  });
  const menu = page.getByRole("button", { name: "Menu" });
  await page.keyboard.press("Tab");
  if (info.project.name === "mobile") {
    await expect(menu).toBeFocused();
    await menu.press("Enter");
    await expect(page.getByRole("link", { name: "About" })).toBeVisible();
    await page.screenshot({ path: "test-results/menu.png" });
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await expect(page.getByRole("link", { name: "About" })).toBeHidden();
    await menu.click();
    await page.keyboard.press("Tab");
  }
  await expect(page.getByRole("link", { name: "Posts" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Posts" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("No posts yet.")).toBeVisible();
  if (info.project.name === "mobile") await menu.click();
  await page.getByRole("link", { name: "About" }).click();
  await expect(page.getByRole("main", { name: "About" })).toBeEmpty();
  await page.reload();
  await expect(page.getByRole("main", { name: "About" })).toBeVisible();
  await page.getByRole("link", { name: /home/ }).click();
  await expect(page).toHaveURL("/");
  expect(errors).toEqual([]);
});

test("theme choices persist and browser settings resume live changes", async ({
  page,
}, info) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const body = page.locator("body");
  const toggle = page.getByRole("button", { name: "Color theme" });
  const dark = "rgb(23, 23, 23)";
  const light = "rgb(250, 250, 249)";
  await expect(body).toHaveCSS("background-color", dark);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(body).toHaveCSS("background-color", light);
  await toggle.click();
  const browser = page.getByRole("button", { name: "Browser settings" });
  await expect(browser).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({
    path: "test-results/theme-" + info.project.name + ".png",
  });
  await page.getByRole("button", { name: "Dark" }).click();
  await expect(browser).toBeHidden();
  await expect(body).toHaveCSS("background-color", dark);
  await page.reload();
  await expect(body).toHaveCSS("background-color", dark);
  await toggle.press("Enter");
  await expect(page.getByRole("button", { name: "Dark" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Light" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(body).toHaveCSS("background-color", light);
  await page.reload();
  await expect(body).toHaveCSS("background-color", light);
  await toggle.click();
  await expect(page.getByRole("button", { name: "Light" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await browser.click();
  await expect(body).toHaveCSS("background-color", dark);
  await page.reload();
  await expect(body).toHaveCSS("background-color", dark);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(body).toHaveCSS("background-color", light);
  await toggle.click();
  await expect(browser).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(browser).toBeHidden();
});

test("blocked storage still allows a theme change", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Color theme" }).click();
  await page.getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("header controls fit narrow and intermediate widths", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 390, 430, 760, 761, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.getByRole("searchbox")).toBeInViewport();
    const mobile = width <= 760;
    await expect(page.locator(".brand span")).toBeVisible();
    await expect(page.locator(".brand svg")).toBeVisible({ visible: !mobile });
    if (mobile) {
      const spacing = await page.evaluate(() => {
        const title = document.querySelector(".brand")!.getBoundingClientRect();
        const search = document
          .querySelector(".search")!
          .getBoundingClientRect();
        const icon = document
          .querySelector(".theme-toggle .monitor")!
          .getBoundingClientRect();
        return {
          left: search.left - title.right,
          right: icon.left - search.right,
          width: search.width,
        };
      });
      expect(spacing.left).toBeGreaterThan(0);
      expect(Math.abs(spacing.left - spacing.right)).toBeLessThan(1);
      expect(spacing.width).toBeLessThanOrEqual(width * 0.32);
      await page.getByRole("button", { name: "Menu" }).click();
      const menu = page.locator("#mobile-links");
      await expect(menu).toBeVisible();
      const line = await page
        .locator("header")
        .evaluate(
          (header) =>
            header.getBoundingClientRect().bottom -
            parseFloat(getComputedStyle(header).borderBottomWidth),
        );
      expect(await menu.boundingBox()).toMatchObject({ x: 0, y: line, width });
      await expect(menu).toHaveCSS("border-radius", "0px");
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
    }
    expect(
      await page.evaluate(() => {
        const boxes = Array.from(
          document.querySelectorAll("header a,header label, header button"),
          (el) => el.getBoundingClientRect(),
        );
        const brand = document.querySelector(".brand")!.getBoundingClientRect();
        return (
          (innerWidth <= 760
            ? brand.right < innerWidth / 2
            : Math.abs(brand.x + brand.width / 2 - innerWidth / 2) < 1) &&
          boxes
            .filter((box) => box.width > 0)
            .every(
              (box) =>
                Math.abs(box.y + box.height / 2 - brand.y - brand.height / 2) <
                1,
            ) &&
          document.documentElement.scrollWidth <= innerWidth &&
          boxes.every((a, i) =>
            boxes
              .slice(i + 1)
              .every(
                (b) =>
                  a.right <= b.left ||
                  b.right <= a.left ||
                  a.bottom <= b.top ||
                  b.bottom <= a.top,
              ),
          )
        );
      }),
    ).toBe(true);
  }
});
