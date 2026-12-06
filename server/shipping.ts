import type { PakistanProvince, Product, ShippingQuote } from '../src/types.ts';

export const PAKISTAN_PROVINCES: PakistanProvince[] = [
  'Punjab',
  'Sindh',
  'Islamabad Capital Territory',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Azad Kashmir',
  'Gilgit-Baltistan',
];

export const CITIES_BY_PROVINCE: Record<PakistanProvince, string[]> = {
  Punjab: [
    'Lahore',
    'Rawalpindi',
    'Faisalabad',
    'Multan',
    'Gujranwala',
    'Sialkot',
    'Bahawalpur',
    'Sargodha',
    'Gujrat',
    'Sheikhupura',
  ],
  Sindh: ['Karachi', 'Hyderabad', 'Sukkur', 'Larkana', 'Nawabshah', 'Mirpurkhas'],
  'Islamabad Capital Territory': ['Islamabad'],
  'Khyber Pakhtunkhwa': ['Peshawar', 'Abbottabad', 'Mardan', 'Swat (Mingora)', 'Mansehra', 'Kohat'],
  Balochistan: ['Quetta', 'Gwadar', 'Khuzdar', 'Turbat'],
  'Azad Kashmir': ['Muzaffarabad', 'Mirpur', 'Rawalakot'],
  'Gilgit-Baltistan': ['Gilgit', 'Skardu', 'Hunza'],
};

const ZONE_1_CITIES = new Set(['lahore', 'karachi', 'islamabad', 'rawalpindi']);
const ZONE_2_CITIES = new Set([
  'faisalabad',
  'multan',
  'gujranwala',
  'sialkot',
  'bahawalpur',
  'sargodha',
  'gujrat',
  'sheikhupura',
  'hyderabad',
  'sukkur',
  'peshawar',
  'abbottabad',
  'mardan',
  'quetta',
]);

const HEAVY_UNSERVICEABLE_CITIES = new Set(['turbat', 'hunza']);

export interface CartQuoteLine {
  product: Product;
  quantity: number;
}

export function calculatePakistanShipping(
  province: PakistanProvince,
  city: string,
  lines: CartQuoteLine[]
): ShippingQuote {
  const normalizedCity = city.trim().toLowerCase();
  const subtotal = lines.reduce((sum, l) => sum + l.product.price_pkr * l.quantity, 0);
  const totalWeight = lines.reduce((sum, l) => sum + l.product.weight_kg * l.quantity, 0);
  const heavyLines = lines.filter((l) => l.product.freight_class === 'heavy');
  const hasHeavyFreight = heavyLines.length > 0;
  const heavyUnits = heavyLines.reduce((sum, l) => sum + l.quantity, 0);
  const allCodEligible = lines.every((l) => l.product.cod_eligible);

  // Check remote heavy freight serviceability
  if (hasHeavyFreight && HEAVY_UNSERVICEABLE_CITIES.has(normalizedCity)) {
    return {
      serviceable: false,
      serviceability_reason: `Heavy commercial equipment freight is currently not serviceable by standard courier to ${city}. Please contact our Lahore dispatch desk for custom flatbed transport.`,
      zone_label: 'Zone 3 · Remote Frontier',
      delivery_fee: 0,
      estimated_window: 'Unavailable via automated checkout',
      has_heavy_freight: true,
      freight_note: 'Custom commercial freight arrangement required for this location.',
      cod_available: false,
      cod_restriction_reason: 'Heavy freight is not serviceable in this city.',
      total_weight_kg: totalWeight,
      free_shipping_applied: false,
    };
  }

  let zone: 1 | 2 | 3 = 3;
  let zoneLabel = 'Zone 3 · Extended & Northern Pakistan';
  if (ZONE_1_CITIES.has(normalizedCity)) {
    zone = 1;
    zoneLabel = 'Zone 1 · Metro Express Hub';
  } else if (
    ZONE_2_CITIES.has(normalizedCity) ||
    province === 'Punjab' ||
    province === 'Sindh'
  ) {
    zone = 2;
    zoneLabel = 'Zone 2 · Regional Courier Network';
  }

  let deliveryFee = 0;
  let freeShippingApplied = false;
  let estimatedWindow = '3–5 business days';
  let freightNote = 'Standard courier parcel delivery to doorstep.';

  if (hasHeavyFreight) {
    if (zone === 1) {
      deliveryFee = 4500 + Math.max(0, heavyUnits - 1) * 2500;
      estimatedWindow = '4–6 business days';
      freightNote =
        'Heavy Equipment Freight: Delivered via dedicated hydraulic truck. Basic ground-floor placement included; full technical installation available on request in Lahore, Islamabad, Rawalpindi & Karachi.';
    } else if (zone === 2) {
      deliveryFee = 7500 + Math.max(0, heavyUnits - 1) * 3500;
      estimatedWindow = '5–8 business days';
      freightNote =
        'Inter-City Heavy Freight: Palletized crate dispatch with scheduled courier offloading at your accessible ground entrance. Assembly hardware & manual included.';
    } else {
      deliveryFee = 13500 + Math.max(0, heavyUnits - 1) * 5000;
      estimatedWindow = '7–12 business days';
      freightNote =
        'Extended Heavy Freight: Regional cargo carrier delivery to city terminal or accessible road point. Our logistics team confirms final offloading access prior to dispatch.';
    }
  } else {
    // Standard parcels (weights, bars, benches, accessories, spin bike)
    if (zone === 1 && subtotal >= 50000) {
      deliveryFee = 0;
      freeShippingApplied = true;
      estimatedWindow = '2–3 business days';
    } else {
      const base = zone === 1 ? 450 : zone === 2 ? 650 : 950;
      const perKg = zone === 1 ? 40 : zone === 2 ? 55 : 80;
      const chargeableKg = Math.max(0, Math.ceil(totalWeight - 5));
      deliveryFee = base + chargeableKg * perKg;
      estimatedWindow =
        zone === 1 ? '2–4 business days' : zone === 2 ? '3–5 business days' : '5–8 business days';
    }
  }

  // COD eligibility rules
  const codLimit = zone === 1 ? 100000 : zone === 2 ? 75000 : 35000;
  let codAvailable = true;
  let codRestrictionReason: string | undefined;

  if (hasHeavyFreight || !allCodEligible) {
    codAvailable = false;
    codRestrictionReason =
      'Cash on Delivery is unavailable for heavy freight machines. Please complete secure online card payment to schedule dispatch.';
  } else if (subtotal > codLimit) {
    codAvailable = false;
    codRestrictionReason = `Cash on Delivery is capped at PKR ${codLimit.toLocaleString('en-PK')} for ${zoneLabel}. Use online card payment for instant processing.`;
  }

  return {
    serviceable: true,
    zone_label: zoneLabel,
    delivery_fee: deliveryFee,
    estimated_window: estimatedWindow,
    has_heavy_freight: hasHeavyFreight,
    freight_note: freightNote,
    cod_available: codAvailable,
    cod_restriction_reason: codRestrictionReason,
    total_weight_kg: Math.round(totalWeight * 10) / 10,
    free_shipping_applied: freeShippingApplied,
  };
}
