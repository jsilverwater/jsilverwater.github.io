import { expect, test } from "@playwright/test";

test("the static home page loads and survives a refresh", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    // A revalidated static file can reuse the cached body on reload.
    if (!response.ok() && response.status() !== 304)
      errors.push(response.status() + " " + response.url());
  });
  await page.goto("/");
  const heading = page.getByRole("heading", {
    level: 1,
    name: "Mathematics & Computer Science",
  });
  await expect(heading).toBeVisible();
  await page.reload();
  await expect(heading).toBeVisible();
  await expect(page.locator("main .hero")).toHaveCSS("display", "flex");
  const dark = await page.evaluate(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    dark ? "rgb(23, 23, 23)" : "rgb(250, 250, 249)",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("the hero fills the space below the header and fades independently of posts", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const hero = page.locator(".hero");
  const posts = page.locator(".collection");
  const opacity = () =>
    hero.evaluate((el) => Number(getComputedStyle(el).opacity));
  const checkHeight = async () => {
    const header = await page.locator("header").boundingBox();
    const box = await hero.boundingBox();
    expect(box?.y).toBeCloseTo(header!.height, 0);
    expect(box?.width).toBe(page.viewportSize()!.width);
    expect((await posts.boundingBox())!.y).toBeCloseTo(
      page.viewportSize()!.height,
      0,
    );
  };
  await expect(hero).toHaveCSS("opacity", "1");
  await checkHeight();
  await page.screenshot({
    path: "test-results/hero-" + info.project.name + ".png",
  });
  await page.evaluate(() => scrollTo(0, innerHeight * 0.3));
  await expect.poll(opacity).toBeLessThan(0.9);
  expect(await opacity()).toBeGreaterThan(0);
  await page.screenshot({
    path: "test-results/fade-" + info.project.name + ".png",
  });
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect.poll(opacity).toBe(0);
  await expect(posts).toHaveCSS("opacity", "1");
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(opacity).toBe(1);
  await page.setViewportSize({ width: 667, height: 375 });
  await expect
    .poll(async () => (await posts.boundingBox())!.y)
    .toBeCloseTo(375, 0);
  await checkHeight();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => scrollTo(0, 260));
  await expect(hero).toHaveCSS("opacity", "1");
});

test("a landscape photo fills a portrait hero with a centered crop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const hero = page.locator(".hero");
  await hero.evaluate((el) => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="red"/><rect x="575" width="450" height="900" fill="lime"/><rect x="755" width="90" height="900" fill="blue"/></svg>';
    el.classList.add("hero-photo");
    el.style.backgroundImage =
      'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  });
  await expect(hero).toHaveCSS("background-size", "cover");
  await expect(hero).toHaveCSS("background-position", "50% 50%");
  const png = await hero.screenshot();
  const colors = await page.evaluate(async (encoded) => {
    const image = new Image();
    image.src = "data:image/png;base64," + encoded;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    return [2, image.height - 3].map((y) =>
      [2, 130, 195, 260, 387].map((x) => {
        const rgb = Array.from(ctx.getImageData(x, y, 1, 1).data.slice(0, 3));
        return rgb.indexOf(Math.max(...rgb));
      }),
    );
  }, png.toString("base64"));
  expect(colors).toEqual([
    [1, 1, 2, 1, 1],
    [1, 1, 2, 1, 1],
  ]);
});
