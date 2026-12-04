import { describe, expect, it } from 'vitest';
import { updateSitemapContent } from './generate-seo-snippets.mjs';
import { buildStaticProductRedirectHtml } from './product-redirects.mjs';

describe('release SEO protection', () => {
  it('deduplicates manual and generated URLs and remains stable on a second build', () => {
    const url = 'https://uncleapplestore.com/p/watches/current/';
    const raw = `<urlset><url><loc>${url}</loc></url><url><loc>https://uncleapplestore.com/</loc></url><url><loc>https://uncleapplestore.com/</loc></url></urlset>`;
    const next = updateSitemapContent(raw, [url, url]);
    const locations = [...next.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(locations).toEqual(['https://uncleapplestore.com/', url]);
    expect(updateSitemapContent(next, [url])).toBe(next);
  });

  it('keeps the retired MacBook URL useful without claiming a different device is the same listing', () => {
    const html = buildStaticProductRedirectHtml('/macbook.html');
    expect(html).toContain('url=/macbook.html');
    expect(html).toContain('https://uncleapplestore.com/macbook.html');
    expect(() => buildStaticProductRedirectHtml('/checkout.html')).toThrow();
  });
});
