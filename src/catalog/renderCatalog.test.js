import { describe, expect, it } from 'vitest';

import { buildCatalogCardSummary, renderCatalog, renderRecommendationRail } from './renderCatalog.js';

describe('buildCatalogCardSummary', () => {
  it('surfaces dual-SIM unlock details without duplicating them', () => {
    const result = buildCatalogCardSummary({
      subtitle: '256GB • Excellent • Battery 83%',
      description: 'Factory unlocked. Dual SIM (SIM + eSIM). No SIM lock.',
      price: 21000,
    });

    expect(result.summary).toBe('256GB • Very Clean • Battery 83%');
    expect(result.note).toContain('Very clean condition, good battery.');
    expect(result.note).toContain('Factory unlocked.');
    expect(result.note).toContain('Dual SIM (SIM + eSIM).');
    expect(result.note).not.toContain('No SIM lock.');
    expect(result.priceLabel).toBe('GMD 21,000');
  });

  it('falls back to a ready-to-use note when no condition metadata exists', () => {
    const result = buildCatalogCardSummary({
      description: 'Basic listing with no extra metadata.',
    });

    expect(result.summary).toBe('');
    expect(result.note).toBe('Ready to use.');
    expect(result.priceLabel).toBe('');
  });
});

describe('renderRecommendationRail', () => {
  it('mounts each recommendation once for manual scrolling', () => {
    const mountEl = document.createElement('div');
    document.body.appendChild(mountEl);

    renderRecommendationRail({
      mountEl,
      items: [
        {
          href: '#product-1',
          title: 'iPhone 13',
          summary: '128GB • Battery 86%',
          priceLabel: 'GMD 23,000',
          categoryLabel: 'iPhone',
          product: { images: ['/products/placeholders/placeholder-phone.svg'] },
        },
        {
          href: '#product-2',
          title: 'iPad 10',
          summary: '64GB • Very clean',
          priceLabel: 'GMD 26,000',
          categoryLabel: 'iPad',
          product: { images: ['/products/placeholders/placeholder-phone.svg'] },
        },
      ],
    });

    const section = mountEl.querySelector('.catalog-recommendations');
    const rail = mountEl.querySelector('.catalog-rail');

    expect(section).toBeInTheDocument();
    expect(rail).toBeInTheDocument();
    expect(rail?.isConnected).toBe(true);
    expect(rail?.querySelectorAll('.catalog-rail-card').length).toBe(2);
    expect(rail?.querySelectorAll('.catalog-rail-card-clone').length).toBe(0);

    mountEl.remove();
  });
});

describe('renderCatalog', () => {
  it('keeps permanent detail links when inventory is filtered or assigned different display indexes', () => {
    const mountEl = document.createElement('div');
    document.body.appendChild(mountEl);

    renderCatalog({
      mountEl,
      products: [
        {
          seoSlug: 'iphone-13-128gb-1',
          title: 'iPhone 13',
          productTitle: 'iPhone 13 128GB',
          images: ['/products/placeholders/placeholder-phone.svg'],
        },
        {
          seoSlug: 'iphone-15-256gb-3',
          title: 'iPhone 15',
          productTitle: 'iPhone 15 256GB',
          images: ['/products/placeholders/placeholder-phone.svg'],
        },
      ],
      startIndex: 100000,
      detailIndices: [0, 2],
    });

    const detailLinks = [...mountEl.querySelectorAll('.catalog-actions a')].map((link) =>
      link.getAttribute('href'),
    );

    expect(detailLinks[0]).toMatch(/iphone-13-128gb-1\/$/);
    expect(detailLinks[1]).toMatch(/iphone-15-256gb-3\/$/);

    mountEl.remove();
  });

  it('keeps Details linked to the permanent product page without the WhatsApp helper', () => {
    const previousHelper = window.setWhatsAppHref;
    const mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    delete window.setWhatsAppHref;

    renderCatalog({
      mountEl,
      products: [
        {
          seoSlug: 'iphone-12-128gb',
          title: 'iPhone 12',
          subtitle: '128GB • Very clean • Battery 84%',
          price: 24500,
          description: 'Factory unlocked. Dual SIM (SIM + eSIM).',
          images: ['/products/placeholders/placeholder-phone.svg'],
        },
      ],
    });

    const buyNow = mountEl.querySelector('.catalog-actions a.btn-primary');

    expect(buyNow).toBeInTheDocument();
    expect(buyNow?.textContent).toBe('Details');
    expect(buyNow?.getAttribute('href')).toBe('/p/iphones/iphone-12-128gb/');
    expect(buyNow?.getAttribute('target')).toBeNull();

    if (previousHelper) {
      window.setWhatsAppHref = previousHelper;
    }
    mountEl.remove();
  });
});

it('switches storage, battery, price and detail links directly on a variant card', () => {
  const mountEl = document.createElement('div');
  document.body.appendChild(mountEl);
  const product = {
    seoSlug: 'iphone-xr-options',
    title: 'iPhone XR', productTitle: 'iPhone XR - Options', color: 'Black',
    storage: '64GB / 128GB', batteryHealth: '87% / 89%',
    subtitle: '64GB / Battery 87%: GMD 10,000 • 128GB / Battery 89%: GMD 12,000',
    price: 10000, images: [],
    variants: [{ storage: '64GB', batteryHealth: '87%', price: 10000 }, { storage: '128GB', batteryHealth: '89%', price: 12000 }],
  };
  renderCatalog({ mountEl, products: [product], startIndex: 44 });
  const buttons = mountEl.querySelectorAll('.catalog-variant-button');
  expect(buttons).toHaveLength(2);
  expect(mountEl.querySelector('.catalog-price')).toHaveTextContent(/^GMD 10,000$/);
  buttons[1].click();
  expect(buttons[1]).toHaveAttribute('aria-pressed', 'true');
  expect(buttons[0]).toHaveAttribute('aria-pressed', 'false');
  expect(mountEl.querySelector('.catalog-price')).toHaveTextContent(/^GMD 12,000$/);
  expect(mountEl.querySelector('[data-detail="Battery"]')).toHaveTextContent('89%');
  expect(mountEl.querySelector('[data-detail="Storage"]')).toHaveTextContent('128GB');
  expect(mountEl.querySelector('.catalog-badge-row')).toHaveTextContent('128GB');
  expect(mountEl.querySelector('.catalog-badge-row')).toHaveTextContent('Battery 89%');
  expect(mountEl.querySelector('.catalog-actions a')).toHaveAttribute('href', expect.stringContaining('?variant=1'));
  expect(mountEl.querySelector('.catalog-variant-whatsapp')).not.toBeInTheDocument();
  buttons[0].click();
  expect(mountEl.querySelector('.catalog-price')).toHaveTextContent(/^GMD 10,000$/);
  expect(product.storage).toBe('64GB / 128GB');
  mountEl.remove();
});
