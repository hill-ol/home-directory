import { expect, test, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("opens and closes a project through browser history", async ({ page }) => {
  await page.goto("/");

  await page
    .getByRole("button", { name: "StyleBoard.jsx" })
    .click();

  await expect(page).toHaveURL(/\/projects\/styleboard$/);
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.goBack();

  await expect(page).toHaveURL("/");
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.goForward();

  await expect(page).toHaveURL(/\/projects\/styleboard$/);
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("reach out opens, reports its state, and closes on Escape", async ({ page }) => {
    await page.goto("/work");
    const button = page.getByRole("button", { name: "reach out" });
    const linkedin = page.locator("#reach-out-links").getByRole("link", { name: "LinkedIn" });

    await expect(button).toHaveAttribute("aria-expanded", "false");

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(linkedin).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).toBeFocused();
});

test("an open coursework semester has no automated violations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/coursework", { waitUntil: "networkidle" });

    const semester = page.getByRole("tab", { name: "Spring 2025", exact: true }).locator("visible=true");
    await semester.click();
    await expect(semester).toHaveAttribute("aria-selected", "true");
    await page.waitForTimeout(800);

    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) }))).toEqual([]);
});

test("a direct project URL renders a full page", async ({ page }) => {
    await page.goto("/projects/styleboard");

    await expect(
        page.getByRole("heading", { name: "StyleBoard" }),
    ).toBeVisible();

    await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("project dialog closes with Escape", async ({ page }) => {
    await page.goto("/");

    await page
        .getByRole("button", { name: "StyleBoard.jsx" })
        .click();

    await page.keyboard.press("Escape");

    await expect(page).toHaveURL("/");
    await expect(page.getByRole("dialog")).toBeHidden();
});

async function settledBox(locator: Locator) {
    let previous = await locator.boundingBox();
    for (let i = 0; i < 40; i++) {
        await locator.page().waitForTimeout(50);
        const next = await locator.boundingBox();
        if (previous && next && previous.x === next.x && previous.y === next.y && previous.width === next.width) {
            return next;
        }
        previous = next;
    }
    throw new Error("the window never settled");
}

test.describe("project window", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });

    test.beforeEach(async ({ page }, testInfo) => {
        test.skip(testInfo.project.name === "mobile-chrome", "the window is desktop only");

        await page.goto("/");
        await page.getByRole("button", { name: "StyleBoard.jsx" }).click();
        await expect(page.getByRole("dialog", { name: "StyleBoard" })).toBeVisible();
    });

    test("is not modal, and another folder replaces it in one history entry", async ({ page }) => {
        await expect(page.getByRole("dialog")).not.toHaveAttribute("aria-modal");

        await page.getByRole("button", { name: "CoopScout.py" }).click();

        await expect(page).toHaveURL(/\/projects\/coopscout$/);
        await expect(page.getByRole("dialog", { name: "CoopScout" })).toBeVisible();
        await expect(page.getByRole("dialog")).toHaveCount(1);

        await page.goBack();

        await expect(page).toHaveURL("/");
        await expect(page.getByRole("dialog")).toHaveCount(0);
    });

    test("Escape closes it and returns focus to the folder", async ({ page }) => {
        await expect(page.getByRole("button", { name: "Close StyleBoard" })).toBeFocused();

        await page.keyboard.press("Escape");

        await expect(page).toHaveURL("/");
        await expect(page.getByRole("button", { name: "StyleBoard.jsx" })).toBeFocused();
    });

    test("reach out opens above it and Escape closes only reach out", async ({ page }) => {
        const reachOut = page.getByRole("button", { name: "reach out" });

        await reachOut.click();
        await expect(reachOut).toHaveAttribute("aria-expanded", "true");

        await page.keyboard.press("Escape");

        await expect(reachOut).toHaveAttribute("aria-expanded", "false");
        await expect(page.getByRole("dialog", { name: "StyleBoard" })).toBeVisible();
        await expect(page).toHaveURL(/\/projects\/styleboard$/);
    });

    test("the move button nudges it with the arrow keys", async ({ page }) => {
        const dialog = page.getByRole("dialog");
        const before = await settledBox(dialog);

        await page.getByRole("button", { name: "Move window with the arrow keys" }).focus();
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("Shift+ArrowRight");

        const after = await settledBox(dialog);
        expect(after!.x - before!.x).toBeCloseTo(60, 0);
        expect(after!.y).toBeCloseTo(before!.y, 0);
    });

    test("drags by its title bar", async ({ page }) => {
        const dialog = page.getByRole("dialog");
        const before = await settledBox(dialog);
        const title = await dialog.getByRole("heading", { name: "StyleBoard" }).boundingBox();
        const y = title!.y + title!.height / 2;

        await page.mouse.move(title!.x + 20, y);
        await page.mouse.down();
        await page.mouse.move(title!.x + 140, y, { steps: 8 });
        await page.mouse.up();

        const after = await settledBox(dialog);
        expect(Math.abs(after!.x - before!.x - 120)).toBeLessThan(4);
        expect(Math.abs(after!.y - before!.y)).toBeLessThan(4);
    });

    test("has no automated violations while open", async ({ page }) => {
        await page.waitForTimeout(800);

        const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
        expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) }))).toEqual([]);
    });
});

test("on a phone a project still opens as a modal", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-chrome", "the modal is the mobile layout");

    await page.goto("/");
    await page.getByRole("button", { name: "StyleBoard.jsx" }).click();

    await expect(page.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
});

test.describe("command palette", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });

    const palette = (page: Page) => page.getByRole("dialog", { name: "Search", exact: true });
    const search = (page: Page) => page.getByRole("combobox");

    test.describe("on desktop", () => {
        test.beforeEach(async ({ page }, testInfo) => {
            test.skip(testInfo.project.name === "mobile-chrome", "the menu bar search is desktop only");
            await page.goto("/");
        });

        test("opens from the menu bar and returns focus on Escape", async ({ page }) => {
            const button = page.getByRole("button", { name: "Search", exact: true });

            await button.click();
            await expect(palette(page)).toBeVisible();
            await expect(search(page)).toBeFocused();

            await page.keyboard.press("Escape");

            await expect(palette(page)).toBeHidden();
            await expect(button).toBeFocused();
        });

        test("Ctrl+K toggles it and / opens it", async ({ page }) => {
            await page.keyboard.press("Control+k");
            await expect(palette(page)).toBeVisible();

            await page.keyboard.press("Control+k");
            await expect(palette(page)).toBeHidden();

            await page.keyboard.press("/");
            await expect(palette(page)).toBeVisible();
            await expect(search(page)).toHaveValue("");
        });

        test("a project opens as the window", async ({ page }) => {
            await page.waitForLoadState("networkidle");
            await page.keyboard.press("Control+k");
            await search(page).fill("coop");
            await expect(page.getByRole("option", { name: /^CoopScout/ })).toHaveAttribute("aria-selected", "true");

            await page.keyboard.press("Enter");

            await expect(palette(page)).toBeHidden();
            await expect(page).toHaveURL(/\/projects\/coopscout$/);
            await expect(page.getByRole("dialog", { name: "CoopScout" })).toBeVisible();
        });

        test("arrow keys move the selection", async ({ page }) => {
            await page.keyboard.press("Control+k");
            const options = page.getByRole("option");

            await expect(options.first()).toHaveAttribute("aria-selected", "true");

            await page.keyboard.press("ArrowDown");

            const second = options.nth(1);
            await expect(second).toHaveAttribute("aria-selected", "true");
            await expect(search(page)).toHaveAttribute("aria-activedescendant", (await second.getAttribute("id"))!);

            await page.keyboard.press("ArrowUp");
            await page.keyboard.press("ArrowUp");

            await expect(options.last()).toHaveAttribute("aria-selected", "true");
        });

        test("says so when nothing matches", async ({ page }) => {
            await page.keyboard.press("Control+k");
            await search(page).fill("zzzz");

            await expect(page.getByRole("status")).toHaveText("No results for “zzzz”");
            await expect(page.getByRole("listbox")).toHaveCount(0);
            await expect(search(page)).toHaveAttribute("aria-expanded", "false");
        });

        test("opens from the right-click menu", async ({ page }) => {
            await page.mouse.click(640, 700, { button: "right" });
            await page.getByRole("menuitem", { name: "Search" }).click();

            await expect(palette(page)).toBeVisible();
            await expect(search(page)).toBeFocused();
        });

        test("the shortcut does nothing while another dialog is open", async ({ page }) => {
            await page.goto("/research", { waitUntil: "networkidle" });
            await page.getByRole("button", { name: /^Open .* poster$/ }).first().click();
            const viewer = page.getByRole("dialog", { name: /poster viewer$/ });
            await expect(viewer).toBeVisible();

            await page.keyboard.press("Control+k");

            await expect(palette(page)).toHaveCount(0);
            await expect(viewer).toBeVisible();
        });

        test("Escape closes the palette but leaves reach out open", async ({ page }) => {
            await page.goto("/work", { waitUntil: "networkidle" });
            const reachOut = page.getByRole("button", { name: "reach out" });
            await reachOut.click();
            await page.getByRole("button", { name: "Search", exact: true }).click();
            await expect(palette(page)).toBeVisible();

            await page.keyboard.press("Escape");

            await expect(palette(page)).toBeHidden();
            await expect(reachOut).toHaveAttribute("aria-expanded", "true");
        });

        test("away from the homepage, a project goes to its page", async ({ page }) => {
            await page.goto("/work");
            await page.keyboard.press("Control+k");
            await search(page).fill("styleboard");
            await page.keyboard.press("Enter");

            await expect(page).toHaveURL(/\/projects\/styleboard$/);
            await expect(page.getByRole("heading", { name: "StyleBoard" })).toBeVisible();
            await expect(page.getByRole("dialog")).toHaveCount(0);
        });
    });

    test("opens from the mobile nav", async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== "mobile-chrome", "the nav item is mobile only");

        await page.goto("/");
        await page.getByRole("button", { name: "search", exact: true }).click();

        await expect(palette(page)).toBeVisible();
    });

    test("has no automated violations while open", async ({ page }, testInfo) => {
        await page.goto("/", { waitUntil: "networkidle" });

        if (testInfo.project.name === "mobile-chrome") {
            await page.getByRole("button", { name: "search", exact: true }).click();
        } else {
            await page.keyboard.press("Control+k");
        }
        await expect(palette(page)).toBeVisible();
        await page.waitForTimeout(800);

        const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
        expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) }))).toEqual([]);
    });
});

test("metadata routes are available", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    expect(await robots.text()).toContain("User-Agent");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    expect(await sitemap.text()).toContain("/projects/styleboard");
});

test("the reach-out folder is not in the tab order while closed", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    /*
     * Walk the real tab sequence rather than counting links by role: the
     * folder hides with opacity so it can fade, and neither opacity 0 nor
     * pointerEvents: none removes an element from the tab order. It is inert
     * while closed. Without that, the four contact links sit in the sequence
     * ahead of the button that reveals them and focus disappears four times.
     */
    const invisibleStops: string[] = [];

    for (let i = 0; i < 20; i++) {
        await page.keyboard.press("Tab");

        const stop = await page.evaluate(() => {
            const element = document.activeElement;
            if (!element || element === document.body) return null;

            let opacity = 1;
            let node: Element | null = element;
            while (node && node !== document.body) {
                const value = parseFloat(getComputedStyle(node).opacity);
                if (!Number.isNaN(value)) opacity *= value;
                node = node.parentElement;
            }

            return {
                label:
                    element.getAttribute("aria-label") ??
                    element.textContent?.trim().slice(0, 30) ??
                    element.tagName,
                hidden: opacity < 0.05,
            };
        });

        if (stop === null) break;
        if (stop.hidden) invisibleStops.push(stop.label);
    }

    expect(invisibleStops).toEqual([]);

    // The links are reachable once the folder is actually open.
    await page.getByRole("button", { name: "reach out" }).click();
    await expect(
        page.locator("aside").getByRole("link", { name: "GitHub" }),
    ).toBeVisible();
});

/*
 * Every route, both breakpoints.
 *
 * reducedMotion matters more than it looks: the pages fade their content in
 * with Framer, and axe run mid-fade measures partially transparent text and
 * reports contrast failures that do not exist at rest. Settling the
 * animations first is what makes this stable.
 */
test.describe("accessibility", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });

    const routes = [
        "/",
        "/work",
        "/readme",
        "/research",
        "/coursework",
        "/projects/styleboard",
        "/a-route-that-does-not-exist",
    ];

    /*
     * Open issues, keyed by route, with the project names they fail on.
     * test.fail inverts the assertion, so a fix turns the suite red until
     * the entry is deleted.
     */
    const knownFailures: Record<string, string[]> = {};

    for (const route of routes) {
        test(`${route} has no automated violations`, async ({
            page,
        }, testInfo) => {
            if (knownFailures[route]?.includes(testInfo.project.name)) {
                test.fail();
            }

            /*
             * networkidle, not the default load event. The poster and photo
             * images finish after load, and axe run before they settle
             * measures text against a background that is not there yet.
             */
            await page.goto(route, { waitUntil: "networkidle" });

            /*
             * Scroll the whole page before measuring. Rows animate in with
             * whileInView, so anything below the fold sits at opacity 0 until
             * its observer fires, and axe reads that as unreadable text.
             */
            await page.evaluate(async () => {
                const step = window.innerHeight;
                for (let y = 0; y < document.body.scrollHeight; y += step) {
                    window.scrollTo(0, y);
                    await new Promise((resolve) =>
                        requestAnimationFrame(() => resolve(null)),
                    );
                }
                window.scrollTo(0, 0);
            });

            /*
             * Give the observers a beat before polling.
             *
             * The poll below settles as soon as two consecutive samples
             * match, and that is also true before any animation has
             * started. In isolation the rows are already fading by the
             * first sample, but under full-suite parallelism a page can be
             * slow enough that the poll settles first, and axe then
             * measures a row mid-fade. Rows take 0.45s plus a 0.05s-per-row
             * stagger, so this covers the longest list on the site.
             */
            await page.waitForTimeout(800);

            /*
             * Then wait for the fades to finish.
             *
             * reducedMotion is not enough on its own: MotionConfig runs with
             * reducedMotion="user", which drops transform and layout
             * animations but keeps opacity ones on purpose, since a fade is
             * not a vestibular trigger. Measuring mid-fade reads partially
             * transparent text and invents contrast failures, so poll until
             * every opacity holds steady across two frames.
             */
            await page.waitForFunction(
                () => {
                    const sample = () =>
                        [...document.querySelectorAll("*")]
                            .map((el) => getComputedStyle(el).opacity)
                            .join(",");

                    const before = sample();
                    const holder = window as unknown as {
                        __lastOpacities?: string;
                    };
                    const settled = holder.__lastOpacities === before;
                    holder.__lastOpacities = before;
                    return settled;
                },
                undefined,
                { polling: 120, timeout: 5000 },
            );

            const results = await new AxeBuilder({ page })
                .withTags([
                    "wcag2a",
                    "wcag2aa",
                    "wcag21a",
                    "wcag21aa",
                    "wcag22aa",
                    "best-practice",
                ])
                .analyze();

            expect(
                results.violations.map((violation) => ({
                    id: violation.id,
                    nodes: violation.nodes.map((node) => node.html),
                })),
            ).toEqual([]);
        });
    }
});
