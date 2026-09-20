import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    // Vitest 5 already fakes these three by default. Listing them keeps the loop
    // tests from depending on that default: if an upgrade dropped it, they would
    // fall back to jsdom's rAF, which ticks on a real setInterval.
    fakeTimers: {
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
    },
  },
});
