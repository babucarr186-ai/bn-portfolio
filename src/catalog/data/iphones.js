import { iphones as baseIphones } from './iphones.base.js';

const iphoneSE2022ProductRed = {
  seoSlug: 'iphone-se-2022-64gb-product-red-clean-used-battery-91-1',
  title: 'iPhone SE (2022)',
  subtitle: 'PRODUCT(RED) • 64GB • Clean used • Battery 91% • Charging cable included • No box • GMD 12,000',
  kind: 'phone',
  color: 'PRODUCT(RED)',
  storage: '64GB',
  condition: 'Used - Clean',
  batteryHealth: '91%',
  price: 12000,
  sold: false,
  availability: 'Available',
  listingDate: '2026-10-21',
  whatsAppMessage:
    'Hi Uncle Apple! Please confirm availability for: iPhone SE (2022) - PRODUCT(RED), 64GB, clean used condition, battery health 91%, charging cable included, no box. Price GMD 12,000.',
  shortDescription:
    'Clean used iPhone SE (2022) in PRODUCT(RED) with 64GB storage, 91% battery health and a charging cable.',
  description:
    'iPhone SE (2022) in PRODUCT(RED) with 64GB storage and 91% battery health. Clean used condition with light signs of previous use visible in the supplied photos. A charging cable is included; no box. Price GMD 12,000.',
  productTitle: 'iPhone SE (2022) (64GB) - PRODUCT(RED) - Clean used - Battery 91%',
  productHighlights: [
    '64GB storage',
    'PRODUCT(RED) finish',
    '91% battery health',
    'Clean used condition',
    'Charging cable included',
    'No box',
  ],
  conditionReport: [
    'Used - Clean',
    'Battery health: 91%',
    'Light signs of previous use visible in the photos',
    'Charging cable included',
    'No box',
  ],
  images: [
    'products/iphones/iphone-se-2022-product-red-64gb/iphone-se-2022-product-red-back.jpeg',
    'products/iphones/iphone-se-2022-product-red-64gb/iphone-se-2022-product-red-angle.jpeg',
    'products/iphones/iphone-se-2022-product-red-64gb/iphone-se-2022-product-red-camera.jpeg',
    'products/iphones/iphone-se-2022-product-red-64gb/iphone-se-2022-product-red-battery.jpeg',
    'products/iphones/iphone-se-2022-product-red-64gb/iphone-se-2022-product-red-detail.jpeg',
  ],
  mediaFit: 'contain',
  mediaPad: 10,
};

const iphone18ProMax = {
  seoSlug: 'iphone-18-pro-max-256gb-burgundy-brand-new-in-box-2',
  title: 'iPhone 18 Pro Max',
  subtitle: 'Burgundy • 256GB • Brand new in box • Only available on order',
  kind: 'phone',
  color: 'Burgundy',
  storage: '256GB',
  condition: 'Brand new in box',
  price: 150000,
  sold: true,
  stockRemaining: 0,
  availability: 'Only available on order',
  whatsAppMessage:
    'Hi Uncle Apple! I would like to order an iPhone 18 Pro Max - Burgundy, 256GB, brand new in box. Please confirm the current order price and delivery time.',
  shortDescription: 'Only available on order',
  description: 'Only available on order',
  ctaText: 'Only available on order',
  productTitle: 'iPhone 18 Pro Max (256GB) - Burgundy - Brand new in box',
  productHighlights: [
    '256GB storage',
    'Burgundy finish',
    'Brand new in box',
    'Only available on order',
  ],
  conditionReport: [
    'Brand new condition',
    'Comes in the box',
  ],
  images: [
    'products/iphones/iphone-18-pro-max-256gb-burgundy/IMG_3004.jpeg',
  ],
  mediaFit: 'contain',
};

const targetIndex = baseIphones.findIndex((product) =>
  product?.title === 'iPhone 12 Pro Max' &&
  product?.storage === '128GB' &&
  product?.batteryHealth === '84%'
);

const target = targetIndex >= 0 ? baseIphones[targetIndex] : null;

const updatedTarget = target
  ? {
      ...target,
      subtitle: '128GB • Grade A • Battery 84% • Germany sourced • GMD 26,000',
      condition: 'Used - Grade A',
      availability: 'Available',
      sold: false,
      price: 26000,
      whatsAppMessage:
        'Hi Uncle Apple! Please confirm availability for: iPhone 12 Pro Max - 128GB, Grade A condition, battery 84%, sourced from Germany, factory unlocked, dual SIM (SIM + eSIM). Price GMD 26,000. In The Gambia.',
      description:
        'iPhone 12 Pro Max with 128GB storage, Grade A condition and 84% battery health. Sourced from Germany, tested, factory unlocked and ready to use. Price GMD 26,000.',
      productTitle: 'iPhone 12 Pro Max (128GB) - Grade A - Battery 84% - Germany sourced',
    }
  : null;

const currentIphones = updatedTarget
  ? [updatedTarget, ...baseIphones.filter((_, index) => index !== targetIndex)]
  : baseIphones;

const iphone11Green = {
  seoSlug: 'iphone-11-64gb-green-grade-a-battery-84-43',
  title: 'iPhone 11',
  subtitle: 'Green • 64GB • Grade A • Battery 84% • Box, charger and Lightning EarPods • GMD 14,500',
  kind: 'phone',
  color: 'Green',
  storage: '64GB',
  condition: 'Used - Grade A',
  batteryHealth: '84%',
  price: 14500,
  sold: false,
  availability: 'Available',
  listingDate: '2026-10-20',
  whatsAppMessage: 'Hi Uncle Apple! Please confirm availability for: iPhone 11 - Green, 64GB, Grade A used condition, battery health 84%. Includes box, charger and wired EarPods with Lightning connector. Price GMD 14,500.',
  shortDescription: 'Grade A used iPhone 11 in Green with 64GB storage and 84% battery health. Includes box, charger and wired Lightning EarPods.',
  description: 'iPhone 11 in Green with 64GB storage and 84% battery health. Grade A used condition, clean and well cared for. Includes box, charger and wired EarPods with Lightning connector. Price GMD 14,500.',
  productTitle: 'iPhone 11 (64GB) - Green - Grade A - Battery 84%',
  productHighlights: ['64GB storage', 'Green finish', 'Grade A used condition', '84% battery health', 'Box and charger included', 'Wired EarPods with Lightning connector included'],
  conditionReport: ['Used - Grade A', 'Clean and well cared for', 'Battery health: 84%'],
  images: [
    'products/iphones/iphone-11-green-64gb/iphone-11-green-front.jpeg',
    'products/iphones/iphone-11-green-64gb/iphone-11-green-back.jpeg',
    'products/iphones/iphone-11-green-64gb/iphone-11-green-accessories.jpeg',
  ],
  mediaFit: 'contain',
};

const iphoneXRBlackOptions = {
  seoSlug: 'iphone-xr-black-64gb-or-128gb-used-44',
  title: 'iPhone XR',
  productTitle: 'iPhone XR - Black - 64GB or 128GB - Used',
  subtitle: 'Black • Used • 64GB / Battery 87%: GMD 10,000 • 128GB / Battery 89%: GMD 12,000',
  kind: 'phone',
  color: 'Black',
  storage: '64GB / 128GB',
  batteryHealth: '87% / 89%',
  condition: 'Used',
  price: 10000,
  sold: false,
  availability: 'Available',
  listingDate: '2026-10-21',
  shortDescription: 'Choose 64GB with 87% battery for GMD 10,000 or 128GB with 89% battery for GMD 12,000. Both are used. Product photos are shared between the two options; the battery and storage screenshots show the 64GB device.',
  description: 'Used black iPhone XR. Select 64GB with 87% battery health at GMD 10,000, or 128GB with 89% battery health at GMD 12,000. Shared product photos; screenshots show the 64GB model with 87% battery.',
  whatsAppMessage: 'Hi Uncle Apple! I am interested in the used black iPhone XR, 64GB, battery 87%, GMD 10,000.',
  variants: [
    { storage: '64GB', batteryHealth: '87%', price: 10000 },
    { storage: '128GB', batteryHealth: '89%', price: 12000 },
  ],
  images: [
    'products/iphones/iphone-xr-black-options/iphone-xr-back.jpeg',
    'products/iphones/iphone-xr-black-options/iphone-xr-front.jpeg',
    'products/iphones/iphone-xr-black-options/iphone-xr-box.jpeg',
    'products/iphones/iphone-xr-black-options/iphone-xr-accessories.jpeg',
    'products/iphones/iphone-xr-black-options/iphone-xr-battery-64gb.jpeg',
    'products/iphones/iphone-xr-black-options/iphone-xr-info-64gb.jpeg',
  ],
  mediaFit: 'contain',
};

const iphoneDuoNightSky = {
  seoSlug: 'iphone-duo-512gb-night-sky-45',
  title: 'iPhone Duo',
  productTitle: 'iPhone Duo (512GB) - Night Sky',
  subtitle: '512GB • Night Sky • Available now • No pre-order • Free original Apple case • Price on request',
  kind: 'phone',
  color: 'Night Sky',
  storage: '512GB',
  sold: false,
  availability: 'Available now - No pre-order',
  listingDate: '2026-10-22',
  networkStatus: 'Confirm network compatibility on WhatsApp',
  shortDescription: 'Available now, no pre-order. iPhone Duo with 512GB storage in Night Sky, including a free original Apple case in your choice of colour. Request the price on WhatsApp.',
  description: 'iPhone Duo with 512GB storage in Night Sky. Available to buy now, with no pre-order required. Includes a free original Apple case in your choice of colour. Request the price and your preferred case colour on WhatsApp.',
  longDescription: 'iPhone Duo with 512GB storage in Night Sky. Available to buy now, with no pre-order required. Includes a free original Apple case in your choice of colour. Request the price and your preferred case colour on WhatsApp.',
  whatsAppMessage: 'Hi Uncle Apple! Please share the price of the iPhone Duo, 512GB, Night Sky, available now with no pre-order. I would also like to choose the colour of the free original Apple case.',
  ctaPrimaryLabel: 'Request price on WhatsApp',
  catalogWhatsAppLabel: 'Request price on WhatsApp',
  cardNote: 'No pre-order. Free original Apple case. Choose your colour.',
  ctaTitle: 'Available now - No pre-order',
  ctaText: 'Request the price on WhatsApp and tell us your preferred colour for the free original Apple case.',
  productHighlights: ['512GB storage', 'Night Sky finish', 'Available now - no pre-order', 'Free original Apple case', 'Choice of case colour', 'Price on request via WhatsApp'],
  images: [
    'products/iphones/iphone-duo-512gb-night-sky/iphone-duo-night-sky.jpeg',
    'products/iphones/iphone-duo-512gb-night-sky/iphone-duo-case-burgundy.jpeg',
    'products/iphones/iphone-duo-512gb-night-sky/iphone-duo-case-dark.jpeg',
    'products/iphones/iphone-duo-512gb-night-sky/iphone-duo-flyer.jpg',
  ],
  mediaFit: 'contain',
};

const iphone11Red256GB = {
  seoSlug: 'iphone-11-256gb-red-used-excellent-battery-88-46',
  title: 'iPhone 11',
  productTitle: 'iPhone 11 (256GB) - Red - Used - Battery 88%',
  subtitle: 'Red • 256GB • Excellent used condition • Battery 88% • GMD 18,500',
  kind: 'phone',
  color: 'Red',
  storage: '256GB',
  condition: 'Used - Excellent',
  batteryHealth: '88%',
  price: 18500,
  sold: false,
  availability: 'Available',
  listingDate: '2026-11-07',
  networkStatus: 'Confirm SIM-lock status before purchase',
  faceIdStatus: 'Confirm Face ID status before purchase',
  trustChecks: ['256GB storage', '88% battery health', 'Actual photos of this device', 'Confirm functions and included accessories before purchase'],
  whatsAppMessage: 'Hi Uncle Apple! Please confirm availability for the red iPhone 11, 256GB, excellent used condition with no visible signs of wear, 88% battery health, GMD 18,500. Please also confirm the included accessories.',
  shortDescription: 'Red iPhone 11 with 256GB storage and 88% battery health. Excellent used condition with no visible signs of wear.',
  description: 'Used iPhone 11 in Red with 256GB storage and 88% battery health. Clean, excellent cosmetic condition with no visible signs of wear. Available for GMD 18,500. Contact Uncle Apple Store to confirm availability and included accessories before payment.',
  longDescription: 'This red iPhone 11 has 256GB storage and 88% battery health. It is used and in excellent cosmetic condition, with no visible signs of wear. The photos show the actual red phone. Price: GMD 18,500. Please confirm availability, included accessories and any functional checks with Uncle Apple Store before payment.',
  cardNote: 'Excellent used condition. No visible signs of wear.',
  productHighlights: ['256GB storage', 'Red finish', '88% battery health', 'Excellent used condition', 'No visible signs of wear'],
  keyFeatures: ['256GB storage', 'Red finish', '88% battery health'],
  conditionReport: ['Used - Excellent cosmetic condition', 'No visible signs of wear', 'Battery health: 88%'],
  images: [
    'products/iphones/iphone-11-red-256gb/iphone-11-red-back.jpeg',
    'products/iphones/iphone-11-red-256gb/iphone-11-red-camera.jpeg',
    'products/iphones/iphone-11-red-256gb/iphone-11-red-finish.jpeg',
  ],
  mediaFit: 'contain',
};

const iphone11Green82 = {
  seoSlug: 'iphone-11-64gb-green-clean-good-battery-82',
  useLocalPriceMetadata: true,
  title: 'iPhone 11',
  productTitle: 'iPhone 11 (64GB) - Green - Clean good condition - Battery 82%',
  subtitle: 'Green • 64GB • Clean good condition • Battery 82% • Box, charger, Lightning EarPods and cable • GMD 14,500',
  kind: 'phone',
  color: 'Green',
  storage: '64GB',
  condition: 'Used - Good',
  batteryHealth: '82%',
  price: 14500,
  sold: false,
  stockRemaining: 1,
  availability: 'Available',
  listingDate: '2026-11-21',
  networkStatus: 'Confirm SIM-lock status with the store',
  faceIdStatus: 'Confirm Face ID status with the store',
  trustChecks: ['82% battery health', 'Actual photos of this device', 'Box, charger, Lightning EarPods and cable included'],
  whatsAppMessage: 'Hi Uncle Apple! Please confirm availability for the green iPhone 11, 64GB, clean good used condition, battery health 82%. Includes box, charger, wired Lightning EarPods and charging cable. Price GMD 14,500.',
  shortDescription: 'Green iPhone 11 with 64GB storage and 82% battery health. Clean, good used condition. Box, charger, wired Lightning EarPods and charging cable included.',
  description: 'iPhone 11 in Green with 64GB storage and 82% battery health. Used and in clean, good condition. Includes the box, charger, wired EarPods with Lightning connector and charging cable. Price GMD 14,500. Photos show the actual phone and included accessories.',
  productHighlights: ['64GB storage', 'Green finish', '82% battery health', 'Clean, good used condition', 'Box and charger included', 'Wired Lightning EarPods and charging cable included'],
  conditionReport: ['Used - Good condition', 'Clean cosmetic condition', 'Battery health: 82%', 'Box, charger, wired Lightning EarPods and charging cable included'],
  images: [
    'products/iphones/iphone-11-green-64gb-battery-82/iphone-11-green-back.jpeg',
    'products/iphones/iphone-11-green-64gb-battery-82/iphone-11-green-box-accessories.jpeg',
    'products/iphones/iphone-11-green-64gb-battery-82/iphone-11-green-charger-earpods.jpeg',
  ],
  mediaFit: 'contain',
};

// Keep each seoSlug permanent, even when listings are reordered or edited.
const iphone13PinkDecember = {
  "seoSlug": "iphone-13-pink-128gb-20261203",
  useLocalPriceMetadata: true,
  "title": "iPhone 13",
  "productTitle": "iPhone 13 (128GB) – Pink – Grade A – Battery 86%",
  "subtitle": "Pink • 128GB • Grade A • Battery 86% • Original box and charging cable • GMD 26,000",
  "kind": "phone",
  "color": "Pink",
  "storage": "128GB",
  "condition": "Used - Grade A",
  "batteryHealth": "86%",
  "price": 26000,
  "sold": false,
  "availability": "Available",
  "stockRemaining": 1,
  "listingDate": "2026-12-03",
  "networkStatus": "Confirm SIM-lock status with the store",
  "faceIdStatus": "Confirm Face ID status with the store",
  "shortDescription": "Clean Grade A iPhone 13 in Pink with 128GB storage and 86% battery health. Original Apple box and charging cable included.",
  "description": "This used iPhone 13 in Pink has 128GB storage and 86% battery health. Graded A for its clean cosmetic condition. Includes the original Apple box and charging cable. The six photos show the device and included accessories. Available for GMD 26,000 at Uncle Apple Store, Aziz Mall, OIC Road, Serrekunda, The Gambia.",
  "longDescription": "A clean Grade A iPhone 13 in Pink, with 128GB storage and 86% battery health. Its 6.1-inch Super Retina XDR display, A15 Bionic chip and dual 12MP rear cameras make it a practical everyday phone. Original Apple box and charging cable included. Visit Uncle Apple Store at Aziz Mall from 10:00 to 17:00 Gambian time to inspect the device and confirm its functions before purchase.",
  "whatsAppMessage": "Hi Uncle Apple! Please confirm availability for the iPhone 13 Pink, 128GB, Grade A used condition, 86% battery health, original box and charging cable included. Price GMD 26,000.",
  "productHighlights": [
    "Pink finish",
    "128GB storage",
    "86% battery health",
    "Grade A used condition",
    "Original Apple box and charging cable included"
  ],
  "keyFeatures": [
    "6.1-inch Super Retina XDR display",
    "A15 Bionic chip",
    "Dual 12MP rear cameras",
    "5G capable",
    "MagSafe support"
  ],
  "conditionReport": [
    "Used - Grade A",
    "Clean cosmetic condition",
    "Battery health: 86%",
    "Original box and charging cable included"
  ],
  "trustChecks": [
    "Actual device photos",
    "86% battery health",
    "Original box and charging cable included",
    "Inspect in store before purchase"
  ],
  "images": [
    "products/iphones/iphone-13-pink-128gb-20261203/front-box.jpg",
    "products/iphones/iphone-13-pink-128gb-20261203/screen-box.jpg",
    "products/iphones/iphone-13-pink-128gb-20261203/charging-port.jpg",
    "products/iphones/iphone-13-pink-128gb-20261203/box-accessories.jpg",
    "products/iphones/iphone-13-pink-128gb-20261203/top-edge.jpg",
    "products/iphones/iphone-13-pink-128gb-20261203/side-buttons.jpg"
  ],
  "mediaFit": "contain"
};

const iphone14ProMaxDeepPurple256 = {
  "seoSlug": "iphone-14-pro-max-256gb-deep-purple",
  "useLocalPriceMetadata": true,
  "title": "iPhone 14 Pro Max",
  "productTitle": "iPhone 14 Pro Max 256GB – Deep Purple",
  "subtitle": "Deep Purple • 256GB • Grade A • Battery 85% • GMD 45,000",
  "kind": "phone",
  "color": "Deep Purple",
  "storage": "256GB",
  "condition": "Used - Grade A",
  "batteryHealth": "85%",
  "price": 45000,
  "sold": false,
  "availability": "Available",
  "stockRemaining": 1,
  "listingDate": "2026-12-11",
  "shortDescription": "Grade A iPhone 14 Pro Max 256GB in Deep Purple with 85% battery health. GMD 45,000 at Uncle Apple Store, Aziz Mall, The Gambia.",
  "description": "This used iPhone 14 Pro Max has 256GB of storage, a Deep Purple finish and 85% battery health. It’s in Grade A condition with no visible signs of wear. The box, original Apple charger and charging cable are included. Visit Uncle Apple Store at Aziz Mall, Senegambia, to inspect it in person.",
  "keyFeatures": [
    "Genuine Apple device",
    "6.7-inch Super Retina XDR display with ProMotion",
    "A16 Bionic chip",
    "48MP main camera"
  ],
  "conditionReport": [
    "Grade A – no visible signs of wear",
    "85% battery health",
    "Box, original Apple charger and charging cable included"
  ],
  "whatsAppMessage": "Hi Uncle Apple Store, is the Deep Purple iPhone 14 Pro Max 256GB with 85% battery health still available for GMD 45,000?",
  "images": [
    "products/iphones/iphone-14-pro-max-256gb-deep-purple/front.jpg",
    "products/iphones/iphone-14-pro-max-256gb-deep-purple/back.jpg",
    "products/iphones/iphone-14-pro-max-256gb-deep-purple/charging-port.jpg",
    "products/iphones/iphone-14-pro-max-256gb-deep-purple/camera.jpg",
    "products/iphones/iphone-14-pro-max-256gb-deep-purple/lenses.jpg",
    "products/iphones/iphone-14-pro-max-256gb-deep-purple/box.jpg"
  ],
  "mediaFit": "contain"
};

const iphone13ProMaxSierraBlue128 = {
  "seoSlug": "iphone-13-pro-max-128gb-sierra-blue",
  "useLocalPriceMetadata": true,
  "title": "iPhone 13 Pro Max",
  "productTitle": "iPhone 13 Pro Max 128GB – Sierra Blue",
  "subtitle": "Sierra Blue • 128GB • Battery 85% • GMD 33,000",
  "kind": "phone",
  "color": "Sierra Blue",
  "storage": "128GB",
  "condition": "Used",
  "batteryHealth": "85%",
  "price": 33000,
  "sold": false,
  "availability": "Available",
  "stockRemaining": 1,
  "listingDate": "2026-12-11",
  "shortDescription": "Used iPhone 13 Pro Max 128GB in Sierra Blue with 85% battery health. GMD 33,000 at Uncle Apple Store, Aziz Mall, The Gambia.",
  "description": "This Sierra Blue iPhone 13 Pro Max has 128GB of storage and 85% battery health. Browse the photos for a closer look at the cameras, back and screen, or inspect it at Uncle Apple Store in Aziz Mall, Senegambia.",
  "keyFeatures": [
    "Genuine Apple device",
    "6.7-inch Super Retina XDR display with ProMotion",
    "A15 Bionic chip",
    "Triple 12MP rear cameras"
  ],
  "whatsAppMessage": "Hi Uncle Apple Store, is the Sierra Blue iPhone 13 Pro Max 128GB with 85% battery health available for GMD 33,000?",
  "images": [
    "products/iphones/iphone-13-pro-max-128gb-sierra-blue/angled.jpg",
    "products/iphones/iphone-13-pro-max-128gb-sierra-blue/back.jpg",
    "products/iphones/iphone-13-pro-max-128gb-sierra-blue/box.jpg"
  ],
  "mediaFit": "contain"
};

const iphone14ProMaxSpaceBlack256 = {
  seoSlug: 'iphone-14-pro-max-256gb-space-black',
  useLocalPriceMetadata: true,
  title: 'iPhone 14 Pro Max',
  productTitle: 'iPhone 14 Pro Max 256GB - Space Black',
  seoMetaTitle: 'iPhone 14 Pro Max 256GB Space Black in The Gambia | GMD 48,000',
  seoMetaDescription: 'Used iPhone 14 Pro Max 256GB in Space Black with 96% battery health, original box and original charger. GMD 48,000 at Uncle Apple Store, Aziz Mall, Serrekunda.',
  subtitle: 'Space Black • 256GB • Used • Battery 96% • Original box and charger • GMD 48,000',
  kind: 'phone',
  color: 'Space Black',
  storage: '256GB',
  condition: 'Used',
  batteryHealth: '96%',
  price: 48000,
  sold: false,
  availability: 'Available',
  stockRemaining: 1,
  listingDate: '2026-12-26',
  authenticity: 'Parts history: confirm in store',
  networkStatus: 'Confirm in store',
  faceIdStatus: 'Confirm in store',
  shortDescription: 'Used iPhone 14 Pro Max in Space Black with 256GB storage and 96% battery health. Original box and original charger included. GMD 48,000.',
  description: 'This used iPhone 14 Pro Max has 256GB of storage, a Space Black finish and 96% battery health. It includes the original box and original charger. The three photos show the device from the front and back with its box. Visit Uncle Apple Store at Aziz Mall, Serrekunda, to inspect it and confirm condition and functions before payment.',
  productHighlights: [
    'Space Black finish',
    '256GB storage',
    '96% battery health',
    'Used condition',
    'Original box and original charger included',
  ],
  keyFeatures: [
    'Genuine Apple device',
    '6.7-inch Super Retina XDR display with ProMotion',
    'A16 Bionic chip',
    '48MP main camera',
    'Dynamic Island',
  ],
  conditionReport: [
    'Used condition',
    'Battery health: 96%',
    'Original box and original charger included',
    'Inspect cosmetic condition, parts history and device functions in store',
  ],
  trustItems: [
    'Actual device photos',
    'Clear battery health and accessory details',
    'Inspect the device in store',
    'Confirm the exact device on WhatsApp before payment',
  ],
  trustChecks: [
    'Actual device photos',
    '96% battery health',
    'Original box and original charger included',
    'Confirm parts history and device functions in store',
  ],
  ctaText: 'Chat on WhatsApp to confirm availability and arrange inspection before payment. For local enquiries in The Gambia: +220 83 301 3139.',
  whatsAppMessage: 'Hi Uncle Apple Store, is the Space Black iPhone 14 Pro Max 256GB with 96% battery health, original box and original charger still available for GMD 48,000?',
  images: [
    'products/iphones/iphone-14-pro-max-256gb-space-black/front-box.webp',
    'products/iphones/iphone-14-pro-max-256gb-space-black/screen-off-box.webp',
    'products/iphones/iphone-14-pro-max-256gb-space-black/rear-box.webp',
  ],
  mediaFit: 'contain',
};

const iphone13Blue128 = {
  seoSlug: 'iphone-13-128gb-blue-83',
  useLocalPriceMetadata: true,
  title: 'iPhone 13',
  productTitle: 'iPhone 13 128GB - Blue',
  seoMetaTitle: 'iPhone 13 128GB Blue in The Gambia | GMD 23,000',
  seoMetaDescription: 'Used iPhone 13 128GB in Blue with 83% battery health, fully tested and charging cable included. GMD 23,000 at Uncle Apple Store, Aziz Mall, Serrekunda.',
  subtitle: 'Blue • 128GB • Used • Battery 83% • Fully tested • Charging cable • GMD 23,000',
  kind: 'phone',
  color: 'Blue',
  storage: '128GB',
  condition: 'Used',
  batteryHealth: '83%',
  price: 23000,
  sold: false,
  availability: 'Available',
  stockRemaining: 1,
  listingDate: '2026-12-27',
  authenticity: 'Parts history: confirm in store',
  networkStatus: '5G capable; SIM lock status: confirm in store',
  faceIdStatus: 'Confirm in store',
  shortDescription: 'Fully tested used iPhone 13 128GB in Blue, with 83% battery health and charging cable included. GMD 23,000.',
  description: 'This fully tested used iPhone 13 has 128GB storage, a Blue finish and 83% battery health. Includes the phone and charging cable only. The three photos show the actual device from the front, back and side. Visit Uncle Apple Store at Aziz Mall to inspect the device before payment.',
  productHighlights: ['Blue finish', '128GB storage', '83% battery health', 'Fully tested', 'Phone and charging cable included'],
  keyFeatures: ['Genuine Apple device', '6.1-inch Super Retina XDR OLED display', 'A15 Bionic chip', 'Dual 12MP rear cameras', '5G support', 'MagSafe charging support'],
  conditionReport: ['Used condition', 'Battery health: 83%', 'Fully tested', 'Phone and charging cable included', 'Inspect cosmetic condition and confirm parts history in store'],
  trustItems: ['Actual device photos', 'Fully tested', 'Clear battery health and accessory details', 'Inspect the device in store'],
  trustChecks: ['Actual device photos', 'Fully tested', '83% battery health', 'Phone and charging cable included'],
  ctaText: 'Chat on WhatsApp to confirm availability and arrange inspection before payment. For local enquiries in The Gambia: +220 83 301 3139.',
  whatsAppMessage: 'Hi Uncle Apple Store, is the Blue iPhone 13 128GB with 83% battery health and charging cable still available for GMD 23,000?',
  images: [
    'products/iphones/iphone-13-128gb-blue-83/back.webp',
    'products/iphones/iphone-13-128gb-blue-83/front.webp',
    'products/iphones/iphone-13-128gb-blue-83/side.webp',
  ],
  mediaFit: 'contain',
};

export const iphones = [iphone13ProMaxSierraBlue128, iphone14ProMaxDeepPurple256, iphone13PinkDecember, iphoneSE2022ProductRed, iphone18ProMax, ...currentIphones, iphone11Green, iphoneXRBlackOptions, iphoneDuoNightSky, iphone11Red256GB, iphone11Green82, iphone14ProMaxSpaceBlack256, iphone13Blue128].map((product) => {
  const discountedIphone13Slugs = new Set([
    'iphone-13-pink-128gb-20261203',
    'iphone-13-128gb-starlight-used-excellent-battery-86-20',
    'iphone-13-128gb-pink-used-like-new-battery-85-22',
    'iphone-13-128gb-starlight-used-almost-new-battery-81-23',
  ]);
  if (!discountedIphone13Slugs.has(product.seoSlug) || product.sold || product.reserved || Number(product.stockRemaining ?? 1) <= 0 || product.price !== 26000) return product;
  const originalPrice = product.price;
  const price = Math.round(originalPrice * 0.95);
  const replacePrice = (value) => typeof value === 'string' ? value.replaceAll('GMD 26,000', 'GMD 24,700') : value;
  const discounted = { ...product, price, originalPrice, discountPercent: 5 };
  for (const field of ['subtitle', 'description', 'shortDescription', 'longDescription', 'seoMetaTitle', 'seoMetaDescription', 'whatsAppMessage', 'ctaText']) {
    if (typeof discounted[field] === 'string') discounted[field] = replacePrice(discounted[field]);
  }
  if (!discounted.whatsAppMessage) discounted.whatsAppMessage = `Hi Uncle Apple Store, is the ${product.color} iPhone 13 128GB with ${product.batteryHealth} battery health available for GMD 24,700?`;
  return discounted;
});
