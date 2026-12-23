import { startOfferCountdown } from '../src/catalog/offerCountdown.js';
import { formatListingDate, getListingDate } from '../src/catalog/listingDates.js';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildCatalogCardSummary } from '../src/catalog/renderCatalog.js';
import { getProductPath, getProductSlug, validateProductUrls } from '../src/catalog/productUrls.js';
import { buildProductRedirectBlock, buildStaticProductRedirectHtml } from './product-redirects.mjs';
import { WHATSAPP_NUMBER_E164 } from '../src/contactConfig.js';
import { accessories } from '../src/catalog/data/accessories.js';
import { airpods } from '../src/catalog/data/airpods.js';
import { appleTvHome } from '../src/catalog/data/appleTvHome.js';
import { giftCards } from '../src/catalog/data/giftcards.js';
import { iphones } from '../src/catalog/data/iphones.js';
import { ipads } from '../src/catalog/data/ipads.js';
import { macbooks } from '../src/catalog/data/macbooks.js';
import { watches } from '../src/catalog/data/watches.js';

const scriptPath = fileURLToPath(import.meta.url);
const projectRoot = dirname(dirname(scriptPath));
const siteOrigin = 'https://uncleapplestore.com';
const storeId = 'https://uncleapplestore.com/#store';
const productPathBase = '/p';
export const whatsappNumber = WHATSAPP_NUMBER_E164;
const sharedLocationCopy = 'The Gambia, Banjul, Serrekunda, Brikama, Bakau, and nearby delivery routes. Dakar requests can be confirmed on WhatsApp before payment.';

const pageConfigs = [
  {
    key: 'iphones',
    file: 'index.html',
    absoluteUrl: `${siteOrigin}/`,
    sectionLabel: 'iPhone',
    pageLabel: 'iPhones',
    locationCopy: sharedLocationCopy,
    products: iphones,
  },
  {
    key: 'ipads',
    file: 'ipads.html',
    absoluteUrl: `${siteOrigin}/ipads.html`,
    sectionLabel: 'iPad',
    pageLabel: 'iPads',
    locationCopy: sharedLocationCopy,
    products: ipads,
  },
  {
    key: 'macbooks',
    file: 'macbook.html',
    absoluteUrl: `${siteOrigin}/macbook.html`,
    sectionLabel: 'MacBook',
    pageLabel: 'MacBooks',
    locationCopy: sharedLocationCopy,
    products: macbooks,
  },
  {
    key: 'watches',
    file: 'apple-watch.html',
    absoluteUrl: `${siteOrigin}/apple-watch.html`,
    sectionLabel: 'Apple Watch',
    pageLabel: 'Apple Watch listings',
    locationCopy: sharedLocationCopy,
    products: watches,
  },
  {
    key: 'airpods',
    file: 'airpods.html',
    absoluteUrl: `${siteOrigin}/airpods.html`,
    sectionLabel: 'AirPods',
    pageLabel: 'AirPods listings',
    locationCopy: sharedLocationCopy,
    products: airpods,
  },
  {
    key: 'giftcards',
    file: 'gift-cards.html',
    absoluteUrl: `${siteOrigin}/gift-cards.html`,
    sectionLabel: 'Apple Gift Card',
    pageLabel: 'Apple Gift Card listings',
    locationCopy: sharedLocationCopy,
    products: giftCards,
  },
  {
    key: 'accessories',
    file: 'accessories.html',
    absoluteUrl: `${siteOrigin}/accessories.html`,
    sectionLabel: 'Apple accessory',
    pageLabel: 'Apple accessory listings',
    locationCopy: sharedLocationCopy,
    products: accessories,
  },
  {
    key: 'appletvhome',
    file: 'apple-tv-home.html',
    absoluteUrl: `${siteOrigin}/apple-tv-home.html`,
    sectionLabel: 'Apple TV and Home',
    pageLabel: 'Apple TV and Home listings',
    locationCopy: sharedLocationCopy,
    products: appleTvHome,
  },
];

function normalizeSpace(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttribute(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitSentences(value) {
  return normalizeSpace(value)
    .split(/(?<=[.!?])\s+/)
    .map((part) => normalizeSpace(part))
    .filter(Boolean);
}

function canonicalizeDescriptionPart(value) {
  return normalizeSpace(value)
    .toLowerCase()
    .replace(/[.!?]+$/g, '')
    .replace(/\bgood\s+good\b/g, 'good')
    .replace(/\bexcellent\s+very clean\b/g, 'very clean')
    .replace(/\bclean\s+clean\b/g, 'clean')
    .replace(/\bready to use\s+ready to use\b/g, 'ready to use');
}

export function cleanDescriptionText(value) {
  return normalizeSpace(value)
    .replace(/\bGood\s+Good\b/g, 'Good')
    .replace(/\bExcellent\s+Very clean\b/g, 'Very clean')
    .replace(/\bClean\s+Clean\b/g, 'Clean')
    .replace(/\bReady to use\.\s+Ready to use\./g, 'Ready to use.');
}

export function buildSchemaDescription(product, summary) {
  const parts = [];
  const seen = new Set();

  splitSentences(cleanDescriptionText(product?.description)).forEach((part) => {
    const key = canonicalizeDescriptionPart(part);
    if (!key || seen.has(key)) return;
    seen.add(key);
    parts.push(part);
  });

  if (!parts.length) {
    [summary?.summary, summary?.note].forEach((part) => {
      const cleanedPart = cleanDescriptionText(part);
      const key = canonicalizeDescriptionPart(cleanedPart);
      if (!key || seen.has(key)) return;
      seen.add(key);
      parts.push(cleanedPart);
    });
  }

  return normalizeSpace(parts.join(' '));
}

function asTextArray(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => normalizeSpace(item)).filter(Boolean);
}

function uniqueText(values) {
  const seen = new Set();
  const result = [];

  values.forEach((item) => {
    const text = normalizeSpace(item);
    const key = text.toLowerCase();
    if (!text || seen.has(key)) return;
    seen.add(key);
    result.push(text);
  });

  return result;
}

function hasTopic(items, pattern) {
  return items.some((item) => pattern.test(normalizeSpace(item)));
}

function normalizeSchemaPrice(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  if (value === null || value === undefined || value === '') return null;

  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
}

function formatCurrency(value) {
  const price = normalizeSchemaPrice(value);
  if (price === null) return 'Price on request';
  return `GMD ${new Intl.NumberFormat('en-US').format(price)}`;
}

function toAbsoluteUrl(value) {
  const raw = normalizeSpace(value);
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${siteOrigin}/${raw.replace(/^\/+/, '')}`;
}

function pickProductImages(product) {
  const inputs = [];
  if (Array.isArray(product?.images)) inputs.push(...product.images);
  if (product?.image) inputs.push(product.image);

  return uniqueText(
    inputs
      .map((image) => normalizeSpace(image))
      .filter(Boolean)
      .map((image) => image.replace(/\?.*$/, ''))
      .map(toAbsoluteUrl),
  );
}

function schemaConditionUrl(product) {
  const condition = normalizeSpace(product?.condition || product?.subtitle).toLowerCase();
  if (condition.includes('brand new') || condition.includes('sealed')) {
    return 'https://schema.org/NewCondition';
  }
  return 'https://schema.org/UsedCondition';
}

function schemaAvailabilityUrl(product) {
  return product?.sold ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock';
}

function buildProductUrl(config, product) {
  return `${siteOrigin}${getProductPath(config.key, product)}`;
}

function buildWhatsAppLink(message) {
  const text = normalizeSpace(message || 'Hi Uncle Apple! Please confirm availability for this device.');
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}

function containsText(product, pattern) {
  const haystack = [
    product?.title,
    product?.subtitle,
    product?.description,
    product?.shortDescription,
    product?.longDescription,
    product?.authenticity,
    product?.certification,
    product?.importedFrom,
    ...(Array.isArray(product?.keyFeatures) ? product.keyFeatures : []),
    ...(Array.isArray(product?.conditionReport) ? product.conditionReport : []),
    ...(Array.isArray(product?.trustItems) ? product.trustItems : []),
  ]
    .map((item) => normalizeSpace(item))
    .filter(Boolean)
    .join(' ');

  return pattern.test(haystack);
}

function buildPartsStatus(product) {
  if (normalizeSpace(product?.authenticity)) return normalizeSpace(product.authenticity);
  if (containsText(product, /original parts/i)) return 'Original parts';
  return 'Checked by Uncle Apple Store';
}

function buildNetworkStatus(product) {
  if (normalizeSpace(product?.networkStatus)) return normalizeSpace(product.networkStatus);
  const description = [product?.subtitle, product?.description].map((item) => normalizeSpace(item)).join(' ');
  if (/dual sim|sim\s*\+\s*esim|nano.?sim\s*\+\s*esim/i.test(description)) return 'Dual SIM (SIM + eSIM)';
  if (/factory unlocked|frei ab werk|no sim lock|ohne simlock/i.test(description)) return 'Factory unlocked';
  return 'Unlocked network';
}

function buildFaceIdStatus(product, config) {
  if (config.key !== 'iphones') return 'Not applicable';
  if (normalizeSpace(product?.faceIdStatus)) return normalizeSpace(product.faceIdStatus);
  if (/iphone\s*(se|7|8|duo)\b/i.test(normalizeSpace(product?.title))) return 'Touch ID model';
  if (containsText(product, /face id/i)) return 'Face ID tested';
  return 'Face ID tested';
}

function buildGeneratedMetaDescription(product, config, fields) {
  const title = normalizeSpace(product?.pageTitle || product?.productTitle || product?.title || `${config.sectionLabel} listing`);
  const partsStatus = buildPartsStatus(product);
  const importedFrom = normalizeSpace(product?.importedFrom || product?.origin);
  const availabilityCopy = product?.sold ? 'This item is sold.' : `${formatCurrency(product?.price)}.`;
  return normalizeSpace(
    `${title} from Uncle Apple Store in The Gambia. ${fields.condition} condition.${fields.batteryHealth ? ` ${fields.batteryHealth} battery health.` : ''}${fields.storage ? ` ${fields.storage} storage.` : ''} ${partsStatus}.${importedFrom ? ` ${importedFrom}.` : ''} ${availabilityCopy}`,
  );
}

function buildGeneratedShortDescription(product, config, fields) {
  const title = normalizeSpace(product?.title || product?.pageTitle || config.sectionLabel);
  return normalizeSpace(
    `${title} with ${fields.storage || 'clear device details'}, ${fields.batteryHealth ? `${fields.batteryHealth} battery health, ` : ''}${fields.partsStatus.toLowerCase()}, and ${fields.condition.toLowerCase()} presentation for buyers who want Apple-quality hardware with transparent condition reporting.`,
  );
}

function buildGeneratedLongDescription(product, config, fields) {
  const importedFrom = normalizeSpace(product?.importedFrom || product?.origin);
  return normalizeSpace(
    `${normalizeSpace(product?.title || config.sectionLabel)} is presented in ${fields.color ? `${fields.color.toLowerCase()} ` : ''}${fields.condition.toLowerCase()} condition with ${fields.storage || 'clear storage information'} and ${fields.batteryHealth ? `${fields.batteryHealth} battery health` : 'transparent battery reporting'}. ${fields.partsStatus} and ${fields.network.toLowerCase()} support are stated clearly before payment.${importedFrom ? ` ${importedFrom}.` : ''} ${config.locationCopy}`,
  );
}

function buildStoreSeller() {
  return {
    '@type': 'ElectronicsStore',
    '@id': storeId,
    name: 'Uncle Apple Store',
    url: `${siteOrigin}/`,
    telephone: `+${WHATSAPP_NUMBER_E164}`,
  };
}

export function buildProductSchema(config, product) {
  const summary = buildCatalogCardSummary(product);
  const description = normalizeSpace(product?.seoMetaDescription) || buildSchemaDescription(product, summary);
  const url = buildProductUrl(config, product);
  const price = normalizeSchemaPrice(product?.price);
  // Rich product results need a real public offer. Sold listings hide their
  // price, and price-request listings have none, so describe those as pages.
  const hasPublicOffer = price !== null && !product?.sold;

  const schema = {
    '@context': 'https://schema.org',
    '@type': hasPublicOffer ? 'Product' : 'WebPage',
    '@id': `${url}#${hasPublicOffer ? 'product' : 'webpage'}`,
    name: normalizeSpace(product?.pageTitle || product?.productTitle || product?.title || `${config.sectionLabel} listing`),
    image: pickProductImages(product),
    description,
    url,
  };

  if (hasPublicOffer) {
    schema.brand = { '@type': 'Brand', name: normalizeSpace(product?.brand || 'Apple') };
    schema.itemCondition = schemaConditionUrl(product);
    schema.offers = {
      '@type': 'Offer',
      url,
      priceCurrency: 'GMD',
      ...(product.offerExpiresAt ? { priceValidUntil: product.offerExpiresAt } : {}),
      price,
      availability: schemaAvailabilityUrl(product),
      itemCondition: schemaConditionUrl(product),
      seller: buildStoreSeller(),
    };
  }

  return schema;
}

export function buildBreadcrumbSchema(config, productSchema) {
  const categoryName = config.key === 'iphones'
    ? 'iPhones'
    : normalizeSpace(config.pageLabel).replace(/\s+listings$/i, '');
  const categoryUrl = config.key === 'iphones'
    ? `${siteOrigin}/buy-iphone-gambia/`
    : config.absoluteUrl;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${productSchema.url}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${siteOrigin}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: categoryName,
        item: categoryUrl,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: productSchema.name,
        item: productSchema.url,
      },
    ],
  };
}

function buildItemListSchema(config, productSchemas) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${config.absoluteUrl}#current-inventory`,
    name: `Current ${config.pageLabel} in The Gambia`,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    numberOfItems: productSchemas.length,
    itemListElement: productSchemas.map((schema, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: schema.name,
      url: schema.url,
    })),
  };
}

function buildSchemaMarkup(config) {
  const productSchemas = config.products.map((product) => buildProductSchema(config, product));
  // Product rich results apply to individual product pages, not category grids.
  const schemas = [buildItemListSchema(config, productSchemas)];

  return `<!-- SEO-SCHEMA:START ${config.file} -->\n  <script type="application/ld+json">\n${JSON.stringify(schemas, null, 2)}\n  </script>\n<!-- SEO-SCHEMA:END ${config.file} -->`;
}

function stripGeneratedBlocks(content, file) {
  const escapedFile = escapeRegExp(file);
  return content
    .replace(new RegExp(`\\n?<!-- SEO-GENERATED:START ${escapedFile} -->[\\s\\S]*?<!-- SEO-GENERATED:END ${escapedFile} -->`, 'g'), '')
    .replace(new RegExp(`\\n?<!-- SEO-SCHEMA:START ${escapedFile} -->[\\s\\S]*?<!-- SEO-SCHEMA:END ${escapedFile} -->`, 'g'), '');
}

async function updatePage(config) {
  const pagePath = resolve(projectRoot, config.file);
  const raw = await readFile(pagePath, 'utf8');
  const next = stripGeneratedBlocks(raw, config.file).replace('</head>', `${buildSchemaMarkup(config)}\n</head>`);
  await writeFile(pagePath, next, 'utf8');
}

function renderTextList(items, className = 'product-list') {
  const values = asTextArray(items);
  if (!values.length) return '<p>Information available on request.</p>';
  return `<ul class="${className}">${values.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function renderTagRow(items) {
  const values = asTextArray(items);
  if (!values.length) return '';
  return `<div class="product-highlight-row">${values.map((item) => `<span class="product-tag">${escapeHtml(item)}</span>`).join('')}</div>`;
}

function buildProductPageViewModel(config, product, schema) {
  const pageTitle = normalizeSpace(product?.pageTitle || schema.name);
  const color = normalizeSpace(product?.color);
  const storage = normalizeSpace(product?.storage || String(product?.title || '').match(/\b\d+\s*(?:GB|TB)\b/i)?.[0]);
  const batteryHealth = normalizeSpace(product?.batteryHealth);
  const condition = normalizeSpace(product?.condition || 'Ready to use');
  const partsStatus = buildPartsStatus(product);
  const network = buildNetworkStatus(product);
  const faceIdStatus = buildFaceIdStatus(product, config);
  const showLocalPrice = product.useLocalPriceMetadata
    && schema.offers?.availability === 'https://schema.org/InStock'
    && !product.reserved
    && Number(product.stockRemaining ?? 1) > 0;
  const localTitle = showLocalPrice ? `${product.title} ${storage} in The Gambia | ${formatCurrency(schema.offers.price)}` : '';
  const localDescription = showLocalPrice ? `${color} ${product.title}, ${storage}, with ${batteryHealth} battery health. ${formatCurrency(schema.offers.price)} at Uncle Apple Store, Aziz Mall, Serrekunda.` : '';
  const metaTitle = normalizeSpace(product?.seoMetaTitle || localTitle || `${pageTitle} | Uncle Apple Store`);
  const fallbackMetaDescription = buildGeneratedMetaDescription(product, config, {
    storage,
    batteryHealth,
    condition,
    partsStatus,
  });
  const metaDescription = normalizeSpace(product?.seoMetaDescription || localDescription || schema.description || fallbackMetaDescription);
  const shortDescription = normalizeSpace(product?.shortDescription || product?.description || buildGeneratedShortDescription(product, config, {
    storage,
    batteryHealth,
    condition,
    partsStatus,
  }));
  const fullDescription = normalizeSpace(product?.longDescription || product?.description || buildGeneratedLongDescription(product, config, {
    color,
    storage,
    batteryHealth,
    condition,
    partsStatus,
    network,
  }));
  const authenticity = normalizeSpace(product?.authenticity || product?.parts || 'Authenticity checked');
  const importedFrom = normalizeSpace(product?.importedFrom || product?.origin);
  const importedFromLine = importedFrom
    ? /^imported from\b/i.test(importedFrom)
      ? importedFrom
      : `Imported from ${importedFrom}.`
    : '';
  const certification = normalizeSpace(product?.certification);
  const availabilityText = product?.sold ? (product?.availability || 'Sold out') : product?.reserved ? 'Reserved' : 'Available now';
  const priceText = product?.sold ? '' : formatCurrency(product?.price);
  const originalPriceValue = normalizeSchemaPrice(product?.originalPrice);
  const currentPriceValue = normalizeSchemaPrice(product?.price);
  const discountPercent = Number(product?.discountPercent);
  const hasOffer =
    !product?.sold &&
    originalPriceValue !== null &&
    currentPriceValue !== null &&
    originalPriceValue > currentPriceValue &&
    Number.isFinite(discountPercent) &&
    discountPercent > 0;
  const originalPriceText = hasOffer ? formatCurrency(originalPriceValue) : '';

  const authoredHighlights = asTextArray(product?.productHighlights);
  const authoredKeyFeatures = uniqueText([
    ...asTextArray(product?.keyFeatures),
    ...asTextArray(product?.specs),
  ]);
  const authoredConditionReport = asTextArray(product?.conditionReport);

  const productHighlights = uniqueText([
    ...authoredHighlights,
    color && !hasTopic(authoredHighlights, /\b(color|gold|silver|black|white|blue|green|pink|lavender|purple|midnight|starlight|space gray|space grey|titanium|natural)\b/i) ? color : '',
    storage && !hasTopic(authoredHighlights, /\b\d+\s*(gb|tb)\b|\bstorage\b/i) ? `${storage} storage` : '',
    batteryHealth && !hasTopic(authoredHighlights, /\bbattery\b/i) ? `Battery health ${batteryHealth}` : '',
    condition && !hasTopic(authoredHighlights, /\b(condition|used|new|clean|excellent|good|like new|very clean|sealed)\b/i) ? condition : '',
    authenticity && !hasTopic(authoredHighlights, /\b(authenticity|original parts|parts status|parts)\b/i) ? authenticity : '',
    importedFrom && !hasTopic(authoredHighlights, /\bimported from\b|\bgermany\b|\busa\b|\buk\b|\bdubai\b/i) ? importedFrom : '',
    certification,
  ]);

  const keyFeatures = uniqueText([
    ...authoredKeyFeatures,
    storage && !hasTopic(authoredKeyFeatures, /\b\d+\s*(gb|tb)\b|\bstorage\b/i) ? `${storage} storage` : '',
    batteryHealth && !hasTopic(authoredKeyFeatures, /\bbattery\b/i) ? `Battery health ${batteryHealth}` : '',
  ]);

  const conditionReport = uniqueText([
    ...authoredConditionReport,
    condition && !hasTopic(authoredConditionReport, /\bcondition\b|\bused\b|\bnew\b|\bclean\b|\bexcellent\b|\bgood\b|\blike new\b|\bvery clean\b|\bsealed\b/i) ? `Condition: ${condition}` : '',
    batteryHealth && !hasTopic(authoredConditionReport, /\bbattery\b/i) ? `Battery health: ${batteryHealth}` : '',
    authenticity && !hasTopic(authoredConditionReport, /\b(authenticity|original parts|parts status|parts)\b/i) ? `Authenticity: ${authenticity}` : '',
  ]);

  const trustItems = uniqueText(product?.trustItems || [
    'Genuine Apple devices from Germany',
    'Tested before sale',
    'Authenticity verified',
    'Honest device condition',
    'Trusted by customers across The Gambia',
  ]);

  const trustChecks = uniqueText(product?.trustChecks || [
    importedFromLine || 'Imported from Germany',
    'Device Fully Tested',
    'Honest Battery Reporting',
    config.key === 'iphones' ? (faceIdStatus === 'Touch ID model' ? 'Biometric status checked' : 'Face ID Tested') : '',
    'Uncle Apple Store Verified',
  ]);

  const heroBadges = uniqueText([
    batteryHealth ? `Battery ${batteryHealth}` : '',
    storage,
    color,
    condition,
    /original parts/i.test(partsStatus) ? 'Original Parts' : '',
  ]);

  const specRows = [
    { label: 'Storage', value: storage || 'Not specified' },
    { label: 'Color', value: color || 'Not specified' },
    { label: 'Battery Health', value: batteryHealth || 'Not specified' },
    { label: 'Condition', value: condition },
    { label: 'Parts Status', value: partsStatus },
    ...(config.key === 'iphones' || product?.networkStatus ? [{ label: 'Network', value: network }] : []),
    ...(config.key === 'iphones' ? [{ label: 'Face ID Status', value: faceIdStatus }] : []),
  ];

  return {
    sold: Boolean(product?.sold),
    pageTitle,
    metaTitle,
    metaDescription,
    shortDescription,
    listingDate: getListingDate(product),
    listingDateLabel: formatListingDate(product),
    fullDescription,
    priceText,
    originalPriceText,
    discountPercent: hasOffer ? Math.round(discountPercent) : 0,
    offerExpiresAt: hasOffer ? product.offerExpiresAt : undefined,
    regularWhatsAppMessage: product.regularWhatsAppMessage || '',
    availabilityText,
    whatsappHref: buildWhatsAppLink(product?.whatsAppMessage),
    trustTitle: normalizeSpace(product?.trustTitle || 'Why buyers trust Uncle Apple Store'),
    ctaTitle: normalizeSpace(product?.ctaTitle || (product?.sold ? 'This item has been sold' : 'Ready to confirm this device?')),
    ctaText: normalizeSpace(
      product?.ctaText ||
        (product?.sold
          ? `Browse the current ${config.sectionLabel} listings to find an available option.`
          : 'Chat with Uncle Apple Store on WhatsApp to confirm availability, ask questions, and arrange the next step before payment.'),
    ),
    ctaPrimaryLabel: normalizeSpace(product?.ctaPrimaryLabel || 'Chat on WhatsApp'),
    ctaSecondaryLabel: normalizeSpace(product?.ctaSecondaryLabel || 'Back to listings'),
    heroEyebrow: normalizeSpace(product?.heroEyebrow || `${config.sectionLabel} listing`),
    heroBadges,
    productHighlights,
    keyFeatures,
    conditionReport,
    trustItems,
    trustChecks,
    specRows: product.specRows ?? specRows,
    details: product.details ?? [
      { label: 'Storage', value: storage || 'Not specified' },
      { label: 'Battery health', value: batteryHealth || 'Not specified' },
      { label: 'Condition', value: condition },
      { label: 'Authenticity', value: authenticity },
      { label: 'Color', value: color || 'Not specified' },
      { label: 'Status', value: availabilityText },
    ],
  };
}

function buildProductPageHtml(config, product) {
  const schema = buildProductSchema(config, product);
  const breadcrumbSchema = buildBreadcrumbSchema(config, schema);
  const viewModel = buildProductPageViewModel(config, product, schema);
  const canonical = schema.url;
  const galleryImages = schema.image.length ? schema.image : [`${siteOrigin}/products/placeholders/placeholder-phone.svg`];
  const primaryImage = galleryImages[0];
  const backLink = config.absoluteUrl;
  const breadcrumbCategoryName = breadcrumbSchema.itemListElement[1].name;
  const breadcrumbCategoryUrl = breadcrumbSchema.itemListElement[1].item;
  const priceMarkup = viewModel.originalPriceText
    ? `<div class="product-offer-row"><span class="product-offer-badge">-${escapeHtml(viewModel.discountPercent)}%</span><span class="product-offer-original">${escapeHtml(viewModel.originalPriceText)}</span><span class="product-offer-price">${escapeHtml(viewModel.priceText)}</span></div>`
    : viewModel.priceText
      ? `<div class="product-price">${escapeHtml(viewModel.priceText)}</div>`
      : '';
  const countdownMarkup = viewModel.offerExpiresAt
    ? `<p role="timer" data-offer-expires="${escapeAttribute(viewModel.offerExpiresAt)}" data-regular-price="${escapeAttribute(viewModel.originalPriceText)}" data-regular-message="${escapeAttribute(viewModel.regularWhatsAppMessage)}" style="font-weight:750;color:#b42318;font-variant-numeric:tabular-nums">24-hour offer</p>`
    : '';
  const galleryMarkup = galleryImages.length > 1
    ? `<div class="product-thumb-row">${galleryImages.map((image, imageIndex) => `<button type="button" class="product-thumb" aria-label="Show photo ${imageIndex + 1}" aria-pressed="${imageIndex === 0}"><img src="${escapeAttribute(image)}" alt="${escapeAttribute(`${viewModel.pageTitle} view ${imageIndex + 1}`)}" width="300" height="300" loading="lazy" decoding="async" /></button>`).join('')}</div>
      <div class="photo-controls"><button type="button" data-photo-step="-1" aria-label="Previous photo">‹</button><output>1 / ${galleryImages.length}</output><button type="button" data-photo-step="1" aria-label="Next photo">›</button></div>
      <script src="/product-gallery.js" defer></script>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <link rel="icon" sizes="32x32" type="image/png" href="../../../icons/wood-32.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../../icons/wood-180.png" />
  <link rel="manifest" href="../../../manifest.json" />
  <script defer src="../../../referral.js"></script>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${escapeHtml(viewModel.metaTitle)}</title>
  <meta name="description" content="${escapeAttribute(viewModel.metaDescription)}" />
  <meta name="robots" content="index,follow" />
  <link rel="canonical" href="${escapeAttribute(canonical)}" />
  <meta property="og:site_name" content="Uncle Apple Store" />
  <meta property="og:type" content="product" />
  <meta property="og:title" content="${escapeAttribute(viewModel.metaTitle)}" />
  <meta property="og:description" content="${escapeAttribute(viewModel.metaDescription)}" />
  <meta property="og:url" content="${escapeAttribute(canonical)}" />
  <meta property="og:image" content="${escapeAttribute(primaryImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeAttribute(viewModel.metaTitle)}" />
  <meta name="twitter:description" content="${escapeAttribute(viewModel.metaDescription)}" />
  <meta name="twitter:image" content="${escapeAttribute(primaryImage)}" />
  <link rel="stylesheet" href="/site.css?v=20260304" />
  <style>
    .product-page{padding:30px 0 52px;background:#fff}
    .product-shell{width:min(1400px,calc(100% - 40px));margin:0 auto;display:grid;gap:18px}
    .product-summary-card,.product-media-card,.product-content-grid{display:grid;gap:18px}
    .product-hero{display:grid;gap:18px;align-items:stretch}
    .product-card{background:rgba(255,255,255,.94);border:1px solid rgba(11,15,22,.08);border-radius:28px;box-shadow:0 24px 80px rgba(15,23,42,.08);overflow:hidden}
    .product-media-card,.product-summary-card,.product-section-card{padding:22px}
    .product-media-card{background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(242,245,248,.92))}
    .product-media-stage{min-height:300px;border-radius:22px;background:linear-gradient(180deg,#ffffff 0%,#eef2f6 100%);display:grid;place-items:center;padding:26px;border:1px solid rgba(11,15,22,.06)}
    .product-media-stage img{width:100%;height:380px;max-height:380px;object-fit:contain}
    .product-thumb-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
    .product-thumb{border-radius:16px;padding:10px;border:1px solid rgba(11,15,22,.08);background:#fff;min-height:74px;display:grid;place-items:center}
    .product-thumb img{width:100%;height:58px;max-height:58px;object-fit:contain}
    .product-breadcrumb{display:flex;align-items:center;gap:8px;min-width:0;color:rgba(11,15,22,.62);font-size:.82rem;font-weight:700}
    .product-breadcrumb a{color:inherit;text-decoration:none}
    .product-breadcrumb [aria-current="page"]{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:rgba(11,15,22,.82)}
    .product-eyebrow{margin:0;font-size:.78rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:rgba(11,15,22,.56)}
    .product-title{margin:0;font-size:clamp(2rem,6vw,3.8rem);line-height:.98;letter-spacing:-.045em;font-family:"SF Pro Display","SF Pro Text",ui-sans-serif,system-ui,-apple-system,sans-serif}
    .product-short,.product-section-card p{margin:0;line-height:1.7;color:rgba(11,15,22,.72)}
    .product-highlight-row{display:flex;flex-wrap:wrap;gap:10px}
    .product-trust-strip{display:grid;gap:12px;padding:18px 22px}
    .product-trust-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
    .product-trust-item{display:flex;align-items:center;gap:10px;padding:14px 16px;border-radius:18px;background:rgba(245,247,250,.88);border:1px solid rgba(11,15,22,.06);font-weight:700;color:#0b0f16}
    .product-trust-item::before{content:"✓";display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:999px;background:#0b0f16;color:#fff;font-size:.8rem;flex:0 0 auto}
    .product-tag{display:inline-flex;align-items:center;padding:9px 14px;border-radius:999px;background:rgba(11,15,22,.04);border:1px solid rgba(11,15,22,.08);font-weight:700;font-size:.92rem;color:rgba(11,15,22,.82)}
    .product-detail-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .product-detail-item{padding:16px;border-radius:20px;background:rgba(245,247,250,.9);border:1px solid rgba(11,15,22,.06)}
    .product-detail-label{display:block;font-size:.78rem;font-weight:700;color:rgba(11,15,22,.52);text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px}
    .product-detail-value{display:block;font-size:1rem;font-weight:800;color:#0b0f16}
    .product-purchase-card{display:grid;gap:12px;padding:18px;border-radius:24px;background:linear-gradient(180deg,rgba(11,15,22,.03),rgba(11,15,22,.01));border:1px solid rgba(11,15,22,.06)}
    .product-purchase-card--sold{border:2px solid rgba(185,28,28,.56);background:rgba(254,242,242,.96)}
    .product-price{font-size:clamp(1.75rem,6vw,2.5rem);line-height:1;letter-spacing:-.04em;font-weight:900}
    .product-offer-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .product-offer-badge{display:inline-flex;align-items:center;justify-content:center;padding:6px 9px;border-radius:8px;background:#e30613;color:#fff;font-size:.82rem;font-weight:900;line-height:1}
    .product-offer-original{color:rgba(11,15,22,.65);font-size:1rem;font-weight:750;text-decoration:line-through;text-decoration-thickness:1.5px}
    .product-offer-price{color:#e30613;font-size:clamp(1.55rem,5vw,2.25rem);line-height:1;font-weight:950;letter-spacing:-.035em}
    .product-status{display:inline-flex;align-items:center;gap:8px;font-size:.95rem;color:rgba(11,15,22,.64);font-weight:700}
    .product-dot{width:9px;height:9px;border-radius:999px;background:#16a34a;box-shadow:0 0 0 6px rgba(22,163,74,.12)}
    .product-status--sold{color:#991b1b;font-size:1.05rem;font-weight:950;letter-spacing:.09em;text-transform:uppercase}
    .product-status--sold .product-dot{background:#dc2626;box-shadow:0 0 0 6px rgba(220,38,38,.14)}
    .product-actions{display:flex;flex-direction:column;gap:10px}
    .product-actions .btn{width:100%;min-height:50px}
    .product-list{margin:0;padding-left:18px;display:grid;gap:10px;color:rgba(11,15,22,.76)}
    .product-list li::marker{color:rgba(11,15,22,.42)}
    .product-spec-table{width:100%;border-collapse:collapse}
    .product-spec-table th,.product-spec-table td{padding:14px 0;border-bottom:1px solid rgba(11,15,22,.08);text-align:left;vertical-align:top}
    .product-spec-table th{width:34%;font-size:.84rem;letter-spacing:.04em;text-transform:uppercase;color:rgba(11,15,22,.52)}
    .product-spec-table td{font-weight:700;color:#0b0f16}
    .product-trust-card{background:linear-gradient(180deg,rgba(11,15,22,.96),rgba(22,28,39,.94));color:#fff}
    .product-trust-card h2,.product-trust-card p,.product-trust-card .product-list{color:inherit}
    .product-trust-card .product-list li::marker{color:rgba(255,255,255,.66)}
    .product-cta-card{background:linear-gradient(135deg,rgba(248,250,252,.96),rgba(236,242,247,.96))}
    @media (min-width:900px){.product-hero{grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr)}.product-content-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.product-section-card--wide,.product-trust-card,.product-cta-card{grid-column:1/-1}.product-actions{flex-direction:row}}
    @media (max-width:767px){.product-page{padding-top:18px}.product-media-card,.product-summary-card,.product-section-card,.product-trust-strip{padding:18px}.product-detail-grid{grid-template-columns:1fr}.product-media-stage{min-height:240px;padding:20px}.product-media-stage img{height:300px}.product-thumb-row{grid-template-columns:repeat(2,minmax(0,1fr))}.product-trust-grid{grid-template-columns:1fr}.product-spec-table th,.product-spec-table td{display:block;width:100%;padding:8px 0}.product-spec-table th{padding-top:14px}.product-actions .btn{width:100%}}

    ${config.key === 'macbooks' ? `/* Compact mobile MacBook product details. */
    @media (max-width:767px){
      .product-page{padding:12px 0 28px}
      .product-shell{width:calc(100% - 24px);gap:12px}
      .product-hero,.product-content-grid{gap:12px}
      .product-card{border-radius:12px;box-shadow:none}
      .product-media-card,.product-summary-card,.product-section-card,.product-trust-strip{padding:12px;gap:10px;min-width:0}
      .product-media-stage{min-height:0;padding:8px;border-radius:8px}
      .product-media-stage img{height:210px;max-height:210px}
      .product-thumb-row{display:flex;overflow-x:auto;gap:8px}
      .product-thumb{flex:0 0 64px;min-height:60px;padding:4px;border-radius:8px}
      .product-thumb img{height:50px}
      .product-summary-card{display:flex;flex-direction:column}
      .product-title{font-size:1.3rem;line-height:1.25;letter-spacing:-.02em;overflow-wrap:anywhere}
      .product-eyebrow{font-size:.65rem;letter-spacing:.08em}
      .product-short,.product-section-card p{font-size:.86rem;line-height:1.5}
      .product-purchase-card{order:-1;padding:12px;gap:10px;border-radius:10px}
      .product-summary-card .product-eyebrow,.product-summary-card .product-title{order:-2}
      .product-price,.product-offer-price{font-size:1.5rem;line-height:1.15}
      .product-actions .btn{min-height:44px;font-size:.85rem;padding:10px 12px}
      .product-detail-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .product-detail-item{padding:10px;border-radius:8px;min-width:0}
      .product-detail-label{font-size:.62rem;letter-spacing:.03em;margin-bottom:4px}
      .product-detail-value{font-size:.82rem;overflow-wrap:anywhere}
      .product-highlight-row{gap:6px}
      .product-tag{padding:5px 8px;font-size:.75rem}
      .product-trust-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
      .product-trust-item{padding:8px;font-size:.72rem;border-radius:8px;gap:6px;overflow-wrap:anywhere}
      .product-trust-item::before{width:18px;height:18px}
      .product-section-card h2{font-size:1.05rem;margin:0}
      .product-list{font-size:.86rem;line-height:1.5;gap:6px}
      .product-spec-table{table-layout:fixed}
      .product-spec-table th,.product-spec-table td{display:table-cell;padding:9px 6px;font-size:.78rem;overflow-wrap:anywhere}
      .product-spec-table th{width:38%;letter-spacing:0}
    }` : ''}
    .product-media-card{min-width:0;grid-template-columns:minmax(0,1fr);align-content:start}
    .product-thumb-row{position:relative;display:flex;gap:8px;overflow-x:auto;padding:3px;scrollbar-width:thin}
    .product-thumb{flex:0 0 72px;min-width:0;cursor:pointer;padding:4px}
    .product-thumb[aria-pressed=true]{border-color:#1465bf;box-shadow:0 0 0 1px #1465bf}
    .photo-controls{display:flex;align-items:center;justify-content:center;gap:16px}
    .photo-controls output{font:500 14px system-ui;font-variant-numeric:tabular-nums}
    .photo-controls button{width:44px;height:44px;border-radius:50%;border:1px solid #d5dbe2;background:white;color:#182230;font:26px/1 system-ui;cursor:pointer}
    .photo-controls button:hover,.product-thumb:hover{background:#edf4ff}
    .product-media-card button:focus-visible{outline:2px solid #154982;outline-offset:1px}
  </style>
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
</head>
<body data-page="product">
  <header class="nav" aria-label="Primary navigation">
    <div class="container">
      <div class="nav-inner">
        <a class="logo" href="${escapeAttribute(backLink)}" aria-label="Home">
          <span class="logo-badge" aria-hidden="true">
            <img class="logo-img" src="/brand/header-sticker.webp" alt="Uncle Apple Store" width="550" height="153" loading="eager" decoding="async" />
          </span>
        </a>
        <nav class="nav-links" aria-label="Site links">
          <a href="/">iPhones</a>
          <a href="/ipads.html">iPads</a>
          <a href="/macbook.html">MacBook</a>
          <a href="/apple-watch.html">Apple Watch</a>
          <a href="/airpods.html">AirPods</a>
          <a href="/gift-cards.html">Gift Cards</a>
          <a href="/accessories.html">Accessories</a>
          <a href="/apple-tv-home.html">Apple TV &amp; Home</a>
        </nav>
        <div class="nav-actions"></div>
      </div>
    </div>
  </header>
  <main id="top">
    <section class="section product-page" aria-label="Product details">
      <div class="container product-shell">
        <nav class="product-breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">›</span>
          <a href="${escapeAttribute(breadcrumbCategoryUrl)}">${escapeHtml(breadcrumbCategoryName)}</a><span aria-hidden="true">›</span>
          <span aria-current="page">${escapeHtml(viewModel.pageTitle)}</span>
        </nav>
        <div class="product-hero">
          <article class="product-card product-media-card" aria-label="Product media">
            <div class="product-media-stage">
              <img src="${escapeAttribute(primaryImage)}" alt="${escapeAttribute(viewModel.pageTitle)}" width="1200" height="1200" loading="eager" decoding="async" />
            </div>
            ${galleryMarkup}
          </article>
          <article class="product-card product-summary-card">
            <p class="product-eyebrow">${escapeHtml(viewModel.heroEyebrow)}</p>
            <h1 class="product-title">${escapeHtml(viewModel.pageTitle)}</h1>
            <p class="product-short">${escapeHtml(viewModel.shortDescription)}</p>${viewModel.listingDate ? `\n            <p class="product-short">Listed: <time datetime="${escapeAttribute(viewModel.listingDate)}">${escapeHtml(viewModel.listingDateLabel)}</time></p>` : ''}
            ${renderTagRow(viewModel.heroBadges)}
            <div class="product-detail-grid">
              ${viewModel.details.map((detail) => `<div class="product-detail-item"><span class="product-detail-label">${escapeHtml(detail.label)}</span><span class="product-detail-value">${escapeHtml(detail.value)}</span></div>`).join('')}
            </div>
            <div class="product-purchase-card${viewModel.sold ? ' product-purchase-card--sold' : ''}">
              ${product.variants?.length ? `<div id="product-variant" role="group" aria-label="Choose storage"><p class="catalog-variant-label">Choose storage</p><div class="catalog-variant-options">${product.variants.map((variant, variantIndex) => `<button type="button" class="catalog-variant-button" data-variant="${variantIndex}" aria-pressed="${variantIndex === 0}">${escapeHtml(variant.storage)}</button>`).join('')}</div></div>` : ''}
${priceMarkup ? `              ${priceMarkup}${countdownMarkup}\n` : ''}              <div class="product-status${viewModel.sold ? ' product-status--sold' : ''}"><span class="product-dot" aria-hidden="true"></span>${escapeHtml(viewModel.availabilityText)}</div>
              ${config.key === 'giftcards' ? '<a class="btn btn-primary" href="/gift-cards.html#giftCardOrder">Choose gift card amount</a>' : ''}
              <div class="product-actions">
                ${viewModel.sold
                  ? `<a class="btn btn-primary" href="${escapeAttribute(backLink)}">Browse available ${escapeHtml(config.sectionLabel)}</a>`
                  : `<a class="btn btn-whatsapp" href="${escapeAttribute(viewModel.whatsappHref)}" target="_blank" rel="noopener">${escapeHtml(viewModel.ctaPrimaryLabel)}</a>
                <a class="btn btn-primary" href="${escapeAttribute(backLink)}">${escapeHtml(viewModel.ctaSecondaryLabel)}</a>`}
              </div>
            </div>
          </article>
        </div>
        <article class="product-card product-trust-strip">
          <div class="product-trust-grid">
            ${viewModel.trustChecks.map((item) => `<div class="product-trust-item">${escapeHtml(item)}</div>`).join('')}
          </div>
        </article>
        <div class="product-content-grid">
          <article class="product-card product-section-card product-section-card--wide">
            <h2>Short Description</h2>
            <p>${escapeHtml(viewModel.shortDescription)}</p>
          </article>
          <article class="product-card product-section-card product-section-card--wide">
            <h2>Full Product Description</h2>
            <p>${escapeHtml(viewModel.fullDescription)}</p>
          </article>
          <article class="product-card product-section-card">
            <h2>Key Features</h2>
            ${renderTextList(viewModel.keyFeatures)}
          </article>
          <article class="product-card product-section-card">
            <h2>Condition Report</h2>
            ${renderTextList(viewModel.conditionReport)}
          </article>
          <article class="product-card product-section-card">
            <h2>Product Specifications</h2>
            <table class="product-spec-table">
              <tbody>
                ${viewModel.specRows.map((row) => `<tr><th scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(row.value)}</td></tr>`).join('')}
              </tbody>
            </table>
          </article>
          <article class="product-card product-section-card">
            <h2>Product Highlights</h2>
            ${renderTextList(viewModel.productHighlights)}
          </article>
          <article class="product-card product-section-card product-trust-card">
            <h2>${escapeHtml(viewModel.trustTitle)}</h2>
            ${renderTextList(viewModel.trustItems)}
          </article>
          <article class="product-card product-section-card product-cta-card">
            <h2>${escapeHtml(viewModel.ctaTitle)}</h2>
            <p>${escapeHtml(viewModel.ctaText)}</p>
            <div class="product-actions" style="margin-top:14px">
              ${viewModel.sold
                ? `<a class="btn btn-primary" href="${escapeAttribute(backLink)}">Browse available ${escapeHtml(config.sectionLabel)}</a>`
                : `<a class="btn btn-whatsapp" href="${escapeAttribute(viewModel.whatsappHref)}" target="_blank" rel="noopener">${escapeHtml(viewModel.ctaPrimaryLabel)}</a>
              <a class="btn btn-primary" href="${escapeAttribute(backLink)}">${escapeHtml(viewModel.ctaSecondaryLabel)}</a>`}
            </div>
          </article>
        </div>
      </div>
    </section>
  </main>
  ${viewModel.offerExpiresAt ? `<script>${startOfferCountdown.toString()};startOfferCountdown();</script>` : ''}
  ${product.variants?.length ? `<script src="/product-variants.js" defer data-variants="${escapeAttribute(JSON.stringify(product.variants))}" data-title="${escapeAttribute(product.title)}" data-whatsapp="${escapeAttribute(viewModel.whatsappHref)}"></script>` : ''}
</body>
</html>`;
}


async function writeImacPage() {
  const available = macbooks.filter((product) =>
    /\biMac\b/i.test(product.title) && !product.sold && !product.reserved &&
    Number(product.stockRemaining ?? 1) > 0
  );
  const cards = available.map((product) => {
    const href = '..' + getProductPath('macbooks', product);
    const image = pickProductImages(product)[0];
    const specs = [product.cpu, product.ram, product.storage, product.condition].filter(Boolean).join(' · ');
    return `<article class="imac-card">
      <a href="${escapeAttribute(href)}">
        ${image ? `<img src="${escapeAttribute(image)}" alt="" width="560" height="360">` : ''}
        <h2>${escapeHtml(product.title)}</h2>
      </a>
      <p>${escapeHtml(specs)}</p>
      <strong>${escapeHtml(formatCurrency(product.price))}</strong>
    </article>`;
  });

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>iMacs for Sale in The Gambia | Uncle Apple Store</title>
  <meta name="description" content="Browse iMac desktops at Uncle Apple Store in Aziz Mall, Serrekunda. Compare photos, specifications and prices in dalasi.">
  <link rel="canonical" href="${siteOrigin}/imac/">
  <link rel="stylesheet" href="../site.css">
  <script defer src="../referral.js"></script>
  <style>
    .imac-page { max-width: 64rem; margin: auto; padding: 1.5rem clamp(1rem, 4vw, 3rem) 4rem; }
    .imac-page nav { display: flex; flex-wrap: wrap; gap: 1.25rem; padding-bottom: 2rem; }
    .imac-page h1 { margin-bottom: 1.5rem; }
    .imac-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 1rem; }
    .imac-card { padding: 1rem; border: 1px solid #ddd; border-radius: 1rem; }
    .imac-card img { display: block; width: 100%; height: auto; aspect-ratio: 14 / 9; object-fit: contain; }
    .imac-card h2 { font-size: 1.15rem; margin: 1rem 0 .4rem; }
    .imac-card p { margin: 0 0 .75rem; }
    .imac-page footer { margin-top: 2rem; }
  </style>
</head>
<body>
  <main class="imac-page">
    <nav aria-label="Shop navigation"><a href="../">Uncle Apple Store</a><a href="../models/">Shop</a></nav>
    <h1>iMacs for sale in The Gambia</h1>
    <div class="imac-grid">${cards.join('\n') || '<p>We have no iMacs in stock at the moment.</p>'}</div>
    <footer><a href="../contact/">Visit us at Aziz Mall, Serrekunda</a></footer>
  </main>
</body>
</html>
`;
  const dir = resolve(projectRoot, 'public', 'imac');
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, 'index.html'), html, 'utf8');
}

async function writeShopSearchIndex() {
  const rows = [];
  for (const { key, products } of pageConfigs) {
    for (const product of products) {
      if (product.sold || product.reserved || Number(product.stockRemaining ?? 1) <= 0) continue;
      const variants = product.variants?.length ? product.variants : [null];
      variants.forEach((variant, index) => {
        if (variant?.sold || variant?.reserved || Number(variant?.stockRemaining ?? 1) <= 0) return;
        const item = { ...product, ...variant };
        const details = [item.storage, item.color, item.condition].filter(Boolean).join(' · ');
        rows.push({
          title: item.title,
          details: details || item.subtitle || '',
          keywords: variant ? details : [item.subtitle, item.productTitle].filter(Boolean).join(' '),
          price: formatCurrency(item.price),
          image: item.images?.[0] || '',
          href: '..' + getProductPath(key, product) + (variant ? '?variant=' + index : ''),
        });
      });
    }
  }
  await writeFile(resolve(projectRoot, 'public/models/shop-products.json'), JSON.stringify(rows), 'utf8');
}

async function generateProductPages() {
  const outRoot = resolve(projectRoot, 'public', productPathBase.replace(/^\/+/, ''));
  await rm(outRoot, { recursive: true, force: true });

  for (const config of pageConfigs) {
    for (const product of config.products) {
      const outDir = resolve(outRoot, config.key, getProductSlug(product));
      await mkdir(outDir, { recursive: true });
      await writeFile(resolve(outDir, 'index.html'), buildProductPageHtml(config, product), 'utf8');
    }
  }
}

function stripGeneratedSitemapBlock(content) {
  return content.replace(/\n?<!-- SEO-PRODUCT-URLS:START -->[\s\S]*?<!-- SEO-PRODUCT-URLS:END -->\n?/g, '');
}

function buildSitemapProductBlock(urls) {
  return `<!-- SEO-PRODUCT-URLS:START -->\n${urls.map((url) => `  <url>\n    <loc>${escapeHtml(url)}</loc>\n    <priority>0.3</priority>\n  </url>`).join('\n')}\n<!-- SEO-PRODUCT-URLS:END -->`;
}

export function updateSitemapContent(raw, urls) {
  const productUrls = new Set(urls);
  const seen = new Set();
  const manual = stripGeneratedSitemapBlock(raw).replace(/<url>[\s\S]*?<\/url>/g, (entry) => {
    const url = entry.match(/<loc>(.*?)<\/loc>/)?.[1];
    if (productUrls.has(url) || seen.has(url)) return '';
    seen.add(url);
    return entry;
  });
  return manual.replace(/\s*<\/urlset>\s*$/i, `\n${buildSitemapProductBlock([...productUrls])}\n</urlset>\n`);
}

async function updateSitemap() {
  const sitemapPath = resolve(projectRoot, 'public', 'sitemap.xml');
  const raw = await readFile(sitemapPath, 'utf8');
  const urls = [];

  pageConfigs.forEach((config) => {
    config.products.forEach((product) => {
      urls.push(buildProductUrl(config, product));
    });
  });

  const next = updateSitemapContent(raw, urls);
  await writeFile(sitemapPath, next, 'utf8');
}

export async function generateSeoSnippets() {
  // Fail before deleting or overwriting pages if an author forgets a permanent
  // slug or accidentally reuses an existing listing address.
  const productPaths = validateProductUrls(pageConfigs);
  const redirects = JSON.parse(await readFile(resolve(projectRoot, 'scripts/product-url-redirects.json'), 'utf8'));
  const redirectBlock = buildProductRedirectBlock(redirects, productPaths);
  for (const config of pageConfigs) {
    await updatePage(config);
  }

  await generateProductPages();
  await writeShopSearchIndex();
  await writeImacPage();
  // GitHub Pages ignores _redirects. Instant refresh pages also preserve old
  // product addresses on static hosts; Netlify serves the forced 301 instead.
  for (const [from, to] of Object.entries(redirects)) {
    const outDir = resolve(projectRoot, 'public', from.slice(1));
    await mkdir(outDir, { recursive: true });
    await writeFile(resolve(outDir, 'index.html'), buildStaticProductRedirectHtml(to), 'utf8');
  }
  // This historical 128GB listing has no current equivalent. Keep its old URL
  // usable without advertising stale stock or pointing to a different device.
  const retiredPath = '/p/macbooks/macbook-air-13-3-inch-2019-gold-1-6ghz-i5-8gb-128gb-3/';
  const retiredDir = resolve(projectRoot, 'public', retiredPath.slice(1));
  await mkdir(retiredDir, { recursive: true });
  await writeFile(resolve(retiredDir, 'index.html'), buildStaticProductRedirectHtml('/macbook.html'), 'utf8');
  await updateSitemap();
  const redirectsPath = resolve(projectRoot, 'public/_redirects');
  const existingRedirects = await readFile(redirectsPath, 'utf8');
  const manualRedirects = existingRedirects.replace(/\n?# PRODUCT-URL-REDIRECTS:START\n[\s\S]*?# PRODUCT-URL-REDIRECTS:END\n?/g, '');
  await writeFile(redirectsPath, `${manualRedirects.trimEnd()}\n\n${redirectBlock}\n`, 'utf8');
}

if (process.argv[1] && resolve(process.argv[1]) === scriptPath) {
  await generateSeoSnippets();
}
