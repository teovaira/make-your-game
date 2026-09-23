import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    // Vitest 5 already fakes these three by default. Listing them keeps the loop
    // tests from depending on that default: if an upgrade dropped it, they would
    // fall back to jsdom's rAF, which ticks on a real setInterval.
    fakeTimers: {
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
    },
    // Spreading configDefaults.exclude (not replacing it) keeps node_modules etc.
    // excluded too — setting `exclude` outright would silently drop those defaults.
    // .kilo/ is a gitignored worktree another local tool creates alongside this repo;
    // without this, its own checked-out tests/ directory gets discovered and run
    // a second time by any unscoped `vitest run` (e.g. the pre-commit hook).
    exclude: [...configDefaults.exclude, '**/.kilo/**'],
  },
});
