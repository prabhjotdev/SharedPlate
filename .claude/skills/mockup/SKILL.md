---
name: mockup
description: Build SharedPlate mockups from the shared kit so they match the real app. Use for any mockup, before/after image or design review.
---
1. Copy `.claude/skills/mockup/kit.html` to `.pipeline/mockup/index.html`. Keep its `<style>` block; it mirrors `src/index.css` and the Tailwind classes the app uses.
2. Layout reference: the running app (`emulator` skill) and the page's source. `docs/WIREFRAMES.md` is the original MVP sketch and is out of date on colours and navigation. Navigation is the same at every size: a 56px header with the avatar (Settings), and a bottom bar with Recipes · Library · Shopping · Planner. Recipes has a floating + button.
3. Show every flow from the brief at phone (390×844), tablet (820×1180) and desktop (1440×900). Add empty, loading and error states and at least one dark frame (`class="frame phone dark"`).
4. Use the sample data from `scripts/seed-emulator.mjs`, so designs and screenshots line up:
   - Household "Sample Kitchen": Alex Sample (owner), Sam Sample (member).
   - Recipes: Red Lentil Soup (easy, 35 min, serves 4, favourite, by Alex) · Peanut Noodles (easy, 15 min, serves 2, by Sam) · Slow-Baked Mushroom and Spinach Lasagna (hard, 100 min, serves 6, by Alex; a deliberately long title).
   - Banana Oat Muffins (easy, 30 min, serves 6, by Alex).
   - Restrictions: sugar for the household, banana for Alex. Old filter "Nut-free" (peanut, almond) is not moved to a list yet and is on for Sam.
   - Shopping: Red lentils 500 g, Spinach 1 bag, Milk 2 L (checked, favourite). Planner: Red Lentil Soup today for everyone, Peanut Noodles tomorrow for Sam.
5. Use simple stroke SVG icons (24px viewBox, 2px stroke), not emoji.
6. Run `npx --yes impeccable@4.13.20 detect .pipeline/mockup/` and fix what it finds.
7. The lead publishes it; never publish yourself.
