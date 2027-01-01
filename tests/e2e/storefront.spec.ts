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

    // Singular/plural grammar check on category tile counts
    const categoryText = await page.locator("#shop-by-category").innerText();
    expect(categoryText).toMatch(/\b1\s+title\s+·\s+1\s+edition\b/i);
    expect(categoryText).not.toMatch(/\b1\s+titles\b|\b1\s+editions\b/i);

    // Compact responsive inter-section spacing rhythm
    const viewportWidth = page.viewportSize()?.width ?? 1280;
    const sectionGaps = await page.evaluate(() => {
      const sections = Array.from(document.querySelectorAll("main > section"));
      const gaps: number[] = [];
      for (let i = 0; i < sections.length - 1; i++) {
        const curr = sections[i];
        const next = sections[i + 1];
        if (!curr || !next) continue;
        const a = getComputedStyle(curr);
        const b = getComputedStyle(next);
        gaps.push(
          Math.round(parseFloat(a.paddingBottom) + parseFloat(b.paddingTop))
        );
      }
      return gaps;
    });
    expect(sectionGaps.length).toBeGreaterThanOrEqual(7);
    const maxGap = viewportWidth >= 1024 ? 96 : viewportWidth >= 768 ? 64 : 48;
    for (const gap of sectionGaps) {
      expect(gap).toBeLessThanOrEqual(maxGap);
    }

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

  test("login and signup fit cleanly within 100dvh across viewports with zero footer", async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    const authViewports = [
      { width: 1280, height: 720 },
      { width: 1366, height: 768 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
      { width: 390, height: 844 },
      { width: 360, height: 800 },
    ];

    for (const authPath of ["/login", "/signup"]) {
      for (const vp of authViewports) {
        await page.setViewportSize(vp);
        await page.goto(authPath);
        await expect(page.locator("footer")).toHaveCount(0);
        await expect(page.getByText(/Back to top/i)).toHaveCount(0);
        await expect(page.getByRole("link", { name: "Return to store", exact: true })).toHaveCount(1);
        await expect(page.getByRole("link", { name: /DG World — return to homepage/i })).toHaveCount(1);
        await expect(page.getByText(/Demo Storefront Session|Local Demo Mode|Third-party OAuth/i)).toHaveCount(0);

        const fit = await page.evaluate(() => ({
          scrollH: document.documentElement.scrollHeight,
          innerH: window.innerHeight,
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth,
        }));
        expect(
          fit.scrollH,
          `No vertical overflow on ${authPath} at ${vp.width}x${vp.height}`
        ).toBeLessThanOrEqual(fit.innerH);
        expect(
          fit.scrollW,
          `No horizontal overflow on ${authPath} at ${vp.width}x${vp.height}`
        ).toBeLessThanOrEqual(fit.clientW);
      }
    }

    // Switching Login <-> Signup at 1280x720 stays single-screen without vertical overflow or layout jump
    // and all 3D showcase local product images render cleanly
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/login");
    const authImgs = await page.locator('[data-testid="auth-product-showcase"] img').evaluateAll(async (imgs) => {
      const deadline = Date.now() + 3000;
      while (Date.now() < deadline) {
        if (imgs.every((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)) break;
        await new Promise((r) => setTimeout(r, 60));
      }
      return imgs.map((el) => {
        const img = el as HTMLImageElement;
        return { src: img.getAttribute("src") || "", ok: img.complete && img.naturalWidth > 0 };
      });
    });
    expect(authImgs.length).toBe(3);
    expect(authImgs.every((i) => i.ok)).toBe(true);

    const authSwitch = page.getByTestId("auth-mode-switch");
    const signInTab = authSwitch.getByRole("button", { name: "Sign in", exact: true });
    const createAccountTab = authSwitch.getByRole("button", {
      name: "Create account",
      exact: true,
    });
    const authPill = page.getByTestId("auth-mode-pill");
    await expect(authPill).toHaveCount(1);

    // Floating pill glides on hover and dynamically widens to match Create account
    const signInPillBox = await authPill.boundingBox();
    await createAccountTab.hover();
    await expect.poll(async () => {
      const p = await authPill.boundingBox();
      const target = await createAccountTab.boundingBox();
      if (!p || !target) return 999;
      return Math.abs(p.x - target.x) + Math.abs(p.width - target.width);
    }).toBeLessThan(6);
    const hoveredCreatePillBox = await authPill.boundingBox();
    expect(hoveredCreatePillBox?.width ?? 0).toBeGreaterThan(
      (signInPillBox?.width ?? 0) + 20
    );

    // Leaving toggle restores active emerald pill back to Sign in
    await page.mouse.move(10, 420);
    await expect.poll(async () => {
      const p = await authPill.boundingBox();
      const target = await signInTab.boundingBox();
      if (!p || !target) return 999;
      return Math.abs(p.x - target.x) + Math.abs(p.width - target.width);
    }).toBeLessThan(6);

    await createAccountTab.click();
    await expect(page).toHaveURL(/\/signup/);
    await expect(page.getByRole("heading", { name: "Create demo profile" })).toBeVisible();
    await expect(authPill).toHaveCount(1);
    await expect.poll(async () => {
      const p = await authPill.boundingBox();
      const target = await createAccountTab.boundingBox();
      if (!p || !target) return 999;
      return Math.abs(p.x - target.x) + Math.abs(p.width - target.width);
    }).toBeLessThan(6);

    const afterSwitchH = await page.evaluate(() => ({
      scrollH: document.documentElement.scrollHeight,
      innerH: window.innerHeight,
    }));
    expect(afterSwitchH.scrollH).toBeLessThanOrEqual(afterSwitchH.innerH);

    // Browser Back/Forward keeps pill synchronized without flickering or disappearing
    await page.goBack();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: "Sign in to demo account" })).toBeVisible();
    await expect(authPill).toHaveCount(1);
    await expect.poll(async () => {
      const p = await authPill.boundingBox();
      const target = await signInTab.boundingBox();
      if (!p || !target) return 999;
      return Math.abs(p.x - target.x) + Math.abs(p.width - target.width);
    }).toBeLessThan(6);

    await page.goForward();
    await expect(page).toHaveURL(/\/signup/);
    await expect(authPill).toHaveCount(1);
    await expect.poll(async () => {
      const p = await authPill.boundingBox();
      const target = await createAccountTab.boundingBox();
      if (!p || !target) return 999;
      return Math.abs(p.x - target.x) + Math.abs(p.width - target.width);
    }).toBeLessThan(6);

    // Storefront routes must not render any Back to top button
    for (const storePath of [
      "/",
      "/shop",
      "/product/windows-11-pro",
      "/cart",
      "/about",
    ]) {
      await page.goto(storePath);
      await expect(page.getByText(/Back to top/i)).toHaveCount(0);
    }

    expect(errors).toEqual([]);
  });

  test("hero fits laptop viewports, surfaces are opaque, and basket drawer locks scroll", async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    // Verify compact laptop viewports (1280x720 and 1366x768) show headline, CTAs, active card & controls without vertical stacking
    for (const vp of [
      { width: 1280, height: 720 },
      { width: 1366, height: 768 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/", { waitUntil: "networkidle" });

      const heroCheck = await page.evaluate(() => {
        const header = document.querySelector("header");
        const h1 = document.querySelector("h1");
        const primaryCta = Array.from(document.querySelectorAll("a")).find((a) =>
          a.textContent?.includes("Explore software")
        );
        const stage = document.querySelector(".hero-stage");
        const controls = document.querySelector('[aria-label="Next featured product"]');
        const h1Rect = h1?.getBoundingClientRect();
        const ctaRect = primaryCta?.getBoundingClientRect();
        const stageRect = stage?.getBoundingClientRect();
        const ctrlRect = controls?.getBoundingClientRect();
        const headerRect = header?.getBoundingClientRect();
        return {
          vpH: window.innerHeight,
          headerBottom: headerRect?.bottom ?? 0,
          h1Top: h1Rect?.top ?? 0,
          h1Bottom: h1Rect?.bottom ?? 0,
          ctaBottom: ctaRect?.bottom ?? 0,
          ctaRight: ctaRect?.right ?? 0,
          stageLeft: stageRect?.left ?? 0,
          stageTop: stageRect?.top ?? 0,
          stageHeight: stageRect?.height ?? 0,
          stageBottom: stageRect?.bottom ?? 0,
          ctrlBottom: ctrlRect?.bottom ?? 0,
        };
      });

      expect(heroCheck.h1Top).toBeGreaterThan(heroCheck.headerBottom);
      expect(heroCheck.stageTop).toBeGreaterThan(heroCheck.headerBottom);
      expect(heroCheck.stageHeight).toBeLessThanOrEqual(490);
      expect(heroCheck.ctaRight).toBeLessThanOrEqual(heroCheck.stageLeft + 12);
      expect(heroCheck.ctaBottom).toBeLessThanOrEqual(heroCheck.vpH + 8);
      expect(heroCheck.stageBottom).toBeLessThanOrEqual(heroCheck.vpH + 16);
      expect(heroCheck.ctrlBottom).toBeLessThanOrEqual(heroCheck.vpH + 24);
    }

    // Verify scrolled header, Mega Menu, and Basket Drawer background opacity & scroll lock
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/shop", { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, 320));
    await page.waitForTimeout(220);

    const scrolledHeaderBg = await page
      .locator("header nav")
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    // Scrolled header should have >= 0.95 alpha or opaque rgb()
    expect(scrolledHeaderBg).toMatch(/rgba?\(255,\s*253,\s*246(,\s*(0\.9[5-9]|1(\.0+)?))?\)/);

    // Open All Software Mega Menu
    await page.getByRole("button", { name: /Toggle software categories menu/i }).click();
    const megaMenu = page.locator("#all-software-mega-menu");
    await expect(megaMenu).toBeVisible();
    const megaBg = await megaMenu.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(megaBg).toBe("rgb(255, 253, 246)");
    await page.keyboard.press("Escape");
    await expect(megaMenu).toBeHidden();

    // Open empty Shopping Basket Drawer -> verify solid cream background, body scroll lock, Escape + focus restore
    const basketTrigger = page.getByRole("button", { name: /Open shopping basket/i });
    await basketTrigger.click();
    const basketDialog = page.getByRole("dialog", { name: "Shopping basket" });
    await expect(basketDialog).toBeVisible();
    await expect(page.getByText("Your basket is empty")).toBeVisible();
    const basketBg = await basketDialog.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(basketBg).toBe("rgb(255, 253, 246)");
    const overflowLocked = await page.evaluate(() => document.body.style.overflow);
    expect(overflowLocked).toBe("hidden");

    await page.keyboard.press("Escape");
    await expect(basketDialog).toBeHidden();
    const overflowRestored = await page.evaluate(() => document.body.style.overflow);
    expect(overflowRestored).toBe("");

    expect(errors).toEqual([]);
  });

  test("desktop header floating pill glides on hover, route transitions, category pages, and Back/Forward", async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    const desktopNav = page.locator("header nav");
    const pill = desktopNav.getByTestId("header-floating-pill");
    const homeLink = desktopNav.getByRole("link", { name: "Home", exact: true });
    const serverLink = desktopNav.getByRole("link", { name: "Windows Server", exact: true });
    const windowsLink = desktopNav.getByRole("link", { name: "Windows", exact: true });
    const officeLink = desktopNav.getByRole("link", { name: "Office", exact: true });

    await expect(pill).toHaveCount(1);
    const homeBox = await homeLink.boundingBox();
    const pillOnHome = await pill.boundingBox();
    expect(homeBox && pillOnHome).toBeTruthy();
    expect(Math.abs((pillOnHome?.x ?? 0) - (homeBox?.x ?? 0))).toBeLessThan(6);
    expect(Math.abs((pillOnHome?.width ?? 0) - (homeBox?.width ?? 0))).toBeLessThan(6);

    // Hover Windows Server -> pill adapts width & glides over Windows Server
    await serverLink.hover();
    await expect.poll(async () => {
      const p = await pill.boundingBox();
      const s = await serverLink.boundingBox();
      if (!p || !s) return 999;
      return Math.abs(p.x - s.x) + Math.abs(p.width - s.width);
    }).toBeLessThan(8);

    const serverPillBox = await pill.boundingBox();
    expect((serverPillBox?.width ?? 0)).toBeGreaterThan((pillOnHome?.width ?? 0) + 25);

    // Move mouse away -> returns to Home active item
    await page.mouse.move(10, 420);
    await expect.poll(async () => {
      const p = await pill.boundingBox();
      const h = await homeLink.boundingBox();
      if (!p || !h) return 999;
      return Math.abs(p.x - h.x) + Math.abs(p.width - h.width);
    }).toBeLessThan(8);

    // Route transition + Back/Forward synchronization
    await windowsLink.click();
    await expect(page).toHaveURL(/\/category\/windows/);
    await expect(pill).toHaveCount(1);
    await expect.poll(async () => {
      const p = await pill.boundingBox();
      const w = await windowsLink.boundingBox();
      if (!p || !w) return 999;
      return Math.abs(p.x - w.x) + Math.abs(p.width - w.width);
    }).toBeLessThan(8);

    await officeLink.click();
    await expect(page).toHaveURL(/\/category\/office/);
    await expect.poll(async () => {
      const p = await pill.boundingBox();
      const o = await officeLink.boundingBox();
      if (!p || !o) return 999;
      return Math.abs(p.x - o.x) + Math.abs(p.width - o.width);
    }).toBeLessThan(8);

    await page.goBack();
    await expect(page).toHaveURL(/\/category\/windows/);
    await expect.poll(async () => {
      const p = await pill.boundingBox();
      const w = await windowsLink.boundingBox();
      if (!p || !w) return 999;
      return Math.abs(p.x - w.x) + Math.abs(p.width - w.width);
    }).toBeLessThan(8);

    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(async () => {
      const p = await pill.boundingBox();
      const h = await homeLink.boundingBox();
      if (!p || !h) return 999;
      return Math.abs(p.x - h.x) + Math.abs(p.width - h.width);
    }).toBeLessThan(8);

    // Product detail category sync
    await page.goto("/product/windows-11-pro");
    await expect(pill).toHaveCount(1);
    await expect.poll(async () => {
      const p = await pill.boundingBox();
      const w = await windowsLink.boundingBox();
      if (!p || !w) return 999;
      return Math.abs(p.x - w.x);
    }).toBeLessThan(8);

    expect(errors).toEqual([]);
  });

  test("responsive 11-viewport check, mobile accordions, and mobile menu without horizontal overflow", async ({
    page,
  }) => {
    const viewports = [
      { width: 320, height: 568 },
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 430, height: 932 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1280, height: 720 },
      { width: 1366, height: 768 },
      { width: 1440, height: 900 },
      { width: 1536, height: 864 },
      { width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const route of ["/", "/shop", "/login"]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth
        );
        expect(
          overflow,
          `No horizontal overflow on ${route} at ${vp.width}x${vp.height}`
        ).toBe(false);
      }
    }

    // Mobile menu & mobile footer accordion interaction at 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const shopAccordionBtn = page.locator("footer").getByRole("button", { name: "Shop" });
    await shopAccordionBtn.scrollIntoViewIfNeeded();
    await shopAccordionBtn.click();
    await expect(page.locator("footer").getByRole("link", { name: "All software" })).toBeVisible();

    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Mobile menu" });
    await expect(drawer).toBeVisible();
    await drawer.getByRole("link", { name: "Windows Server" }).click();
    await expect(page).toHaveURL(/\/category\/windows-server/);
  });

  test("visual screenshots across all 12 verification scenarios and Core Web Vitals", async ({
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
    await page.waitForTimeout(450);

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
      // 1. Desktop 1440x900 Hero
      await page.screenshot({
        path: `${shotDir}/01-desktop-hero-1440.png`,
        fullPage: false,
      });

      // 1b. Desktop Windows category active pill visual check
      await page.goto("/category/windows", { waitUntil: "networkidle" });
      await page.waitForTimeout(350);
      await page.screenshot({
        path: `${shotDir}/01b-desktop-windows-nav-pill.png`,
        fullPage: false,
      });

      // 2. Desktop 1280x720 Compact Laptop Hero
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.waitForTimeout(450);
      await page.screenshot({
        path: `${shotDir}/02-desktop-hero-1280.png`,
        fullPage: false,
      });

      // 3. Desktop Scrolled Header over /shop product grid
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/shop", { waitUntil: "networkidle" });
      await page.evaluate(() => window.scrollTo(0, 320));
      await page.waitForTimeout(300);
      await page.screenshot({
        path: `${shotDir}/03-desktop-scrolled-header.png`,
        fullPage: false,
      });

      // 4. Desktop Mega Menu Open over /shop
      await page.getByRole("button", { name: /Toggle software categories menu/i }).click();
      await page.waitForTimeout(300);
      await page.screenshot({
        path: `${shotDir}/04-desktop-mega-menu.png`,
        fullPage: false,
      });
      await page.keyboard.press("Escape");

      // 5. Desktop Empty Basket Drawer
      await page.goto("/", { waitUntil: "networkidle" });
      await page.getByRole("button", { name: /Open shopping basket/i }).click();
      await page.waitForTimeout(350);
      await page.screenshot({
        path: `${shotDir}/05-desktop-basket-empty.png`,
        fullPage: false,
      });
      await page.keyboard.press("Escape");

      // 6. Desktop Filled Basket Drawer
      await page.goto("/product/windows-11-pro", { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Add to basket" }).first().click();
      await page.waitForTimeout(450);
      await page.getByRole("button", { name: /Open shopping basket/i }).click();
      await page.waitForTimeout(350);
      await page.screenshot({
        path: `${shotDir}/06-desktop-basket-filled.png`,
        fullPage: false,
      });
      await page.keyboard.press("Escape");

      // 7. Desktop Global Search Overlay
      await page.keyboard.press("Control+k");
      await page.getByLabel("Search software products").fill("win 11 pro");
      await page.waitForTimeout(300);
      await page.screenshot({
        path: `${shotDir}/07-desktop-search-overlay.png`,
        fullPage: false,
      });
      await page.keyboard.press("Escape");

      // 8. Desktop Compact Inset Floating Footer (+ geometry check) + Tablet + Mobile Footer
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.locator("footer").scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);

      const footerGeometry = await page.evaluate(() => {
        const card = document.querySelector("footer .footer-evergreen");
        const rect = card?.getBoundingClientRect();
        const style = card ? getComputedStyle(card) : null;
        return {
          height: Math.round(rect?.height ?? 0),
          marginLeft: Math.round(rect?.left ?? 0),
          marginRight: Math.round(window.innerWidth - (rect?.right ?? 0)),
          radius: parseFloat(style?.borderTopLeftRadius ?? "0"),
        };
      });
      console.log("[Footer 1440x900]", JSON.stringify(footerGeometry));
      expect(footerGeometry.height).toBeLessThanOrEqual(295);
      expect(footerGeometry.marginLeft).toBeGreaterThanOrEqual(24);
      expect(footerGeometry.marginRight).toBeGreaterThanOrEqual(24);
      expect(footerGeometry.radius).toBeGreaterThanOrEqual(24);

      await page.screenshot({
        path: `${shotDir}/08-desktop-footer.png`,
        fullPage: false,
      });

      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.locator("footer").scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);
      await page.screenshot({
        path: `${shotDir}/08b-tablet-footer.png`,
        fullPage: false,
      });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.locator("footer").scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);
      await page.screenshot({
        path: `${shotDir}/08c-mobile-footer.png`,
        fullPage: false,
      });
      await page.setViewportSize({ width: 1440, height: 900 });

      // 9. Desktop Login & Signup (1280x720 + 1440x900)
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto("/login", { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      await page.screenshot({
        path: `${shotDir}/09a-laptop-login-1280.png`,
        fullPage: false,
      });

      await page.goto("/signup", { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      await page.screenshot({
        path: `${shotDir}/09b-laptop-signup-1280.png`,
        fullPage: false,
      });

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/login", { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      await page.screenshot({
        path: `${shotDir}/09-desktop-login-nofooter.png`,
        fullPage: true,
      });

      // 10. Desktop Signup (No Footer)
      await page.goto("/signup", { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      await page.screenshot({
        path: `${shotDir}/10-desktop-signup-nofooter.png`,
        fullPage: true,
      });

      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto("/signup", { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      await page.screenshot({
        path: `${shotDir}/10b-mobile-signup-360.png`,
        fullPage: false,
      });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/login", { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      await page.screenshot({
        path: `${shotDir}/10c-mobile-login-390.png`,
        fullPage: false,
      });

      // 11. Tablet Home (768x1024)
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.waitForTimeout(450);
      await page.screenshot({
        path: `${shotDir}/11-tablet-home.png`,
        fullPage: false,
      });

      // 12. Mobile Home Hero (390x844)
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.waitForTimeout(450);
      await page.screenshot({
        path: `${shotDir}/12-mobile-home-hero.png`,
        fullPage: false,
      });
    }
  });
});
