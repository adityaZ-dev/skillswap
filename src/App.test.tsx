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

  it('renders Aurora V4 Marketplace view with orbital hero, Floating Dock, Roll No., and Fully Booked offer', () => {
    const html = renderToStaticMarkup(<App />);
    const plainText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

    expect(plainText).toContain('SkillSwap');
    expect(plainText).toContain('Knowledge has no price.');
    expect(plainText).toContain('Exchange skills. Unlock possibilities.');
    expect(plainText).toContain('Explore Skills');
    expect(plainText).toContain('Roll No. 2601030059');
    expect(plainText).toContain('Aarav Mehta');
    expect(plainText).toContain('10 cr');
    expect(plainText).toContain('Fully Booked');
    expect(plainText).toContain('Showing 14 of 14 offers');
    expect(plainText).toContain('Your Offer (Self-Booking Disabled)');
    expect(html).toContain('Switch to light theme');
    expect(html).toContain('Enable interaction sounds');
    expect(html).toContain('Primary dock navigation');
  });
});
