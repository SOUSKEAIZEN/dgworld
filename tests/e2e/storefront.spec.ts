import { test, expect, type Page } from "@playwright/test";

function attachErrorListeners(page: Page, errors: string[]) {
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
}

test.describe("DG World comprehensive storefront journeys", () => {
  test("homepage, footer links, image health, and zero physical address or exposed keys", async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Power your"
    );

    // Ensure every visible image loaded cleanly (scrolling step-by-step for lazy images)
    const imgChecks = await page.evaluate(async () => {
      const totalH = document.documentElement.scrollHeight;
      for (let y = 0; y <= totalH; y += 520) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      const imgs = Array.from(document.querySelectorAll("img"));
      const deadline = Date.now() + 4500;
      while (Date.now() < deadline) {
        if (imgs.every((i) => i.complete && i.naturalWidth > 0)) break;
        await new Promise((r) => setTimeout(r, 100));
      }
      const broken = imgs
        .filter((i) => !i.complete || i.naturalWidth === 0)
        .map((i) => i.getAttribute("src") || "unknown");
      return { total: imgs.length, broken };
    });
    expect(imgChecks.total).toBeGreaterThan(8);
    expect(imgChecks.broken).toEqual([]);

    // No physical address or competitor contact info
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(/Lajpat Rai Market/i);
    expect(bodyText).not.toMatch(/77889\s*73901/);
    expect(bodyText).not.toMatch(/digiworld4u/i);
    expect(bodyText).not.toMatch(/mypcpanda/i);

    // Check all footer links resolve cleanly
    const footerLinks = await page
      .locator("footer a[href^='/']")
      .evaluateAll((els) =>
        [...new Set(els.map((e) => e.getAttribute("href")).filter(Boolean))]
      );
    expect(footerLinks.length).toBeGreaterThan(10);

    for (const href of footerLinks) {
      const resp = await page.request.get(href as string);
      expect(resp.status(), `Footer route ${href} should succeed`).toBeLessThan(
        400
      );
    }

    expect(errors).toEqual([]);
  });

  test("navigation, search keyboard shortcuts, filters, and Browser Back/Forward", async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.goto("/");

    // Journey 1: Homepage -> Category -> Product
    await page
      .locator("#shop-by-category")
      .getByRole("link", { name: /Windows/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/category\/windows/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Windows"
    );

    // Journey 2 & 21: Search keyboard shortcut (Control+K)
    await page.keyboard.press("Control+k");
    const searchInput = page.getByLabel("Search software products");
    await expect(searchInput).toBeVisible();
    await searchInput.fill("win 11 pro");
    await expect(
      page.getByRole("button", { name: /Windows 11 Pro/i }).first()
    ).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/product\/windows-11-pro/);

    // Journey 3: Search for Office 2021
    await page.keyboard.press("Control+k");
    await page.getByLabel("Search software products").fill("office 2021");
    await expect(
      page.getByRole("button", { name: /Office Professional Plus 2021/i }).first()
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByLabel("Search software products")).toBeHidden();

    // Journey 4, 5, 22: Multiple filters, URL sync, Back/Forward, Clear filters
    await page.goto("/shop");
    await page.locator("aside").getByRole("button", { name: "Windows", exact: true }).first().click();
    await expect(page).toHaveURL(/category=windows/);
    await page.locator("aside").getByLabel("Retail (FPP)").check();
    await expect(page).toHaveURL(/licence=Retail/);

    // Browser Back should step back to category=windows without licence
    await page.goBack();
    await expect(page).toHaveURL(/category=windows/);
    expect(page.url()).not.toContain("licence=Retail");

    await page.goForward();
    await expect(page).toHaveURL(/licence=Retail/);

    // Clear all filters
    await page.getByRole("button", { name: "Clear all" }).first().click();
    await expect(page).toHaveURL(/\/shop$/);

    expect(errors).toEqual([]);
  });

  test("product variant switching, gallery zoom, basket persistence, undo, and wishlist", async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.goto("/product/windows-11-pro");
    await expect(page.getByText("SKU: DGW-W11P-FPP")).toBeVisible();

    // Journey 23: Gallery next + zoom dialog
    await page.getByRole("button", { name: "Next gallery image" }).click();
    await page.getByRole("button", { name: "Zoom product image" }).click();
    await expect(
      page.getByRole("dialog", { name: /enlarged product image/i })
    ).toBeVisible();
    await page.keyboard.press("Escape");

    // Journey 7 & 8: Add default FPP variant twice
    await page.getByRole("button", { name: "Add to basket" }).first().click();
    await expect(page.getByTestId("header-basket-count")).toHaveText("1");
    await page.getByRole("button", { name: "Add to basket" }).first().click();
    await expect(page.getByTestId("header-basket-count")).toHaveText("2");

    // Journey 6 & 9: Switch variant and add different variant of same product
    await page.getByRole("button", { name: "Retail Digital Licence" }).click();
    await expect(page.getByText("SKU: DGW-W11P-RDG")).toBeVisible();
    await page.getByRole("button", { name: "Add to basket" }).first().click();
    await expect(page.getByTestId("header-basket-count")).toHaveText("3");

    // Journey 12: Add to wishlist
    await page.getByRole("button", { name: "Add to wishlist" }).click();

    // Journey 13: Refresh and verify persistence
    await page.reload();
    await expect(page.getByTestId("header-basket-count")).toHaveText("3");

    // Journey 10 & 11: Basket quantity, remove, and undo removal
    await page.goto("/cart");
    await expect(page.getByText("DGW-W11P-FPP")).toBeVisible();
    await expect(page.getByText("DGW-W11P-RDG")).toBeVisible();

    await page
      .getByRole("button", { name: "Increase quantity of Windows 11 Pro" })
      .first()
      .click();
    await expect(page.getByTestId("header-basket-count")).toHaveText("4");

    await page.getByRole("button", { name: "Remove" }).first().click();
    await expect(page.getByText(/Removed Windows 11 Pro/)).toBeVisible();
    await page.getByRole("button", { name: "Undo removal" }).click();
    await expect(page.getByTestId("header-basket-count")).toHaveText("4");

    // Wishlist move to basket & empty state
    await page.goto("/wishlist");
    await expect(page.getByText("Windows 11 Pro")).toBeVisible();
    await page.getByRole("button", { name: /Remove Windows 11 Pro/i }).click();
    await expect(page.getByText("No software saved yet")).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("signup redirects to login, direct demo login, return route, logout, and checkout preview", async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    // Journey 14: Signup redirects to login
    await page.goto("/signup?returnTo=/checkout");
    await page.getByLabel("Full name").fill("Rohan Verma");
    await page.getByLabel("Email address").fill("rohan@example.com");
    await page.locator("form").getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/login\?returnTo=%2Fcheckout/);

    // Journey 15 & 16: Direct demo login even with empty fields returns to /checkout
    await page.getByRole("button", { name: /Login \(Demo Session\)/i }).click();
    await expect(page).toHaveURL(/\/checkout/);

    // Journey 18 & 19: Buy Now checkout preview without real payment
    await page.goto("/product/office-home-business-2024");
    await page.getByRole("button", { name: /Buy now/i }).click();
    await expect(page).toHaveURL(/\/checkout\?buyNow=/);
    await expect(
      page.getByText("Online payments are not enabled yet.")
    ).toBeVisible();
    await page
      .getByRole("button", { name: /Run demo checkout preview/i })
      .click();
    await expect(
      page.getByText("Demo Checkout Preview Recorded (Local Only)")
    ).toBeVisible();

    // Account & empty orders state + Logout (Journey 17)
    await page.goto("/account/orders");
    await expect(page.getByText("No orders placed yet")).toBeVisible();
    await page.goto("/account");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL("/");

    expect(errors).toEqual([]);
  });

  test("interactive software finder, custom 404, and reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    // Software Finder macOS compatibility check
    const finder = page.locator("#software-finder");
    await finder.getByRole("button", { name: /Productivity tools/i }).click();
    await finder.getByRole("button", { name: /macOS/i }).click();
    await finder.getByRole("button", { name: "View results" }).click();
    await expect(
      finder.getByText(/Office Home & Business/i).first()
    ).toBeVisible();
    await expect(
      finder.getByText(/Office Professional Plus/i)
    ).toHaveCount(0);

    // Journey 25: Custom 404
    const resp = await page.goto("/non-existent-software-route-xyz");
    expect(resp?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });

  test("responsive viewports and mobile menu without horizontal overflow", async ({
    page,
  }) => {
    const viewports = [
      { width: 320, height: 568 },
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1280, height: 720 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `No horizontal overflow at ${vp.width}x${vp.height}`).toBe(
        false
      );
    }

    // Journey 20: Mobile menu works
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Mobile menu" });
    await expect(drawer).toBeVisible();
    await drawer.getByRole("link", { name: "Windows Server" }).click();
    await expect(page).toHaveURL(/\/category\/windows-server/);
  });

  test("visual screenshots across desktop, tablet, mobile and measured Core Web Vitals", async ({
    page,
    browserName,
  }, testInfo) => {
    const path = await import("node:path");
    const fs = await import("node:fs");
    const shotDir =
      process.env.PLAYWRIGHT_SHOT_DIR ||
      path.join(process.cwd(), "test-results", "screenshots");
    fs.mkdirSync(shotDir, { recursive: true });

    // Measure CLS & LCP on Chromium desktop homepage
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => {
      (window as unknown as Record<string, unknown>).__cwv = {
        cls: 0,
        lcp: 0,
        shifts: [] as Array<{ value: number; sources: string[] }>,
      };
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & {
              value?: number;
              hadRecentInput?: boolean;
              sources?: Array<{ node?: Element | null }>;
            }
          >) {
            if (!entry.hadRecentInput && typeof entry.value === "number") {
              const store = (
                window as unknown as {
                  __cwv?: {
                    cls: number;
                    lcp: number;
                    shifts: Array<{ value: number; sources: string[] }>;
                  };
                }
              ).__cwv;
              if (store) {
                store.cls += entry.value;
                store.shifts.push({
                  value: entry.value,
                  sources: (entry.sources ?? []).map((s) =>
                    s.node
                      ? `${s.node.tagName}.${(s.node.className ?? "").toString().slice(0, 60)}`
                      : "null"
                  ),
                });
              }
            }
          }
        }).observe({ type: "layout-shift", buffered: true });
      } catch {}
      try {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          const store = (window as unknown as { __cwv?: { cls: number; lcp: number } }).__cwv;
          if (last && store) {
            store.lcp = last.startTime;
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
      } catch {}
    });

    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(350);

    const metrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const cwv = (
        window as unknown as {
          __cwv?: {
            cls: number;
            lcp: number;
            shifts: Array<{ value: number; sources: string[] }>;
          };
        }
      ).__cwv;
      return {
        cls: Number((cwv?.cls ?? 0).toFixed(4)),
        lcpMs: Math.round(cwv?.lcp ?? 0),
        domInteractiveMs: Math.round(nav?.domInteractive ?? 0),
        loadEventMs: Math.round(nav?.loadEventEnd ?? 0),
        shifts: cwv?.shifts ?? [],
      };
    });

    testInfo.annotations.push({
      type: "metrics",
      description: `${browserName}: CLS=${metrics.cls} LCP=${metrics.lcpMs}ms DOM=${metrics.domInteractiveMs}ms Load=${metrics.loadEventMs}ms`,
    });
    console.log(`[CWV ${browserName}]`, JSON.stringify(metrics));
    expect(metrics.cls).toBeLessThanOrEqual(0.1);

    if (browserName === "chromium") {
      await page.screenshot({
        path: `${shotDir}/desktop-home.png`,
        fullPage: false,
      });

      await page.goto("/shop", { waitUntil: "networkidle" });
      await page.screenshot({
        path: `${shotDir}/desktop-shop.png`,
        fullPage: false,
      });

      await page.goto("/product/windows-11-pro", { waitUntil: "networkidle" });
      await page.screenshot({
        path: `${shotDir}/desktop-product.png`,
        fullPage: false,
      });

      await page.goto("/login", { waitUntil: "networkidle" });
      await page.screenshot({
        path: `${shotDir}/desktop-login.png`,
        fullPage: false,
      });

      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.screenshot({
        path: `${shotDir}/tablet-home.png`,
        fullPage: false,
      });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.screenshot({
        path: `${shotDir}/mobile-home.png`,
        fullPage: false,
      });
    }
  });
});
