import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App UI render smoke check', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    });
  });

  it('renders landing Marketplace view with editorial identity, Roll No., member switcher, and Fully Booked offer', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain('SkillSwap');
    expect(html).toContain('Learn. Share. Grow together.');
    expect(html).toContain('Knowledge is your currency.');
    expect(html).toContain('Teach one hour. Learn one hour. Keep every credit honest.');
    expect(html).toContain('Roll No. 2601030059');
    expect(html).toContain('Aarav Mehta');
    expect(html).toContain('10 cr');
    expect(html).toContain('Fully Booked');
    expect(html).toContain('Showing 14 of 14 offers');
    expect(html).toContain('Your Offer (Self-Booking Disabled)');
    expect(html).toContain('Switch to dark theme');
  });
});
