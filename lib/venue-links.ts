import type { BusinessSettings } from './shared/schemas';

function includesPlace(value: string, place: string): boolean {
  return value.toLowerCase().includes(place.toLowerCase());
}

export function getVenueAddressLine(
  business: Pick<
    BusinessSettings,
    'streetAddress' | 'landmark' | 'city' | 'state' | 'pinCode' | 'country'
  >,
): string {
  // Street address and landmark often describe the same place with different
  // levels of detail. Keep the longer form instead of printing both.
  const parts: string[] = [];
  for (const candidate of [business.streetAddress, business.landmark]) {
    const value = candidate?.trim();
    if (!value) continue;
    const existingIndex = parts.findIndex(
      (part) => includesPlace(part, value) || includesPlace(value, part),
    );
    if (existingIndex === -1) {
      parts.push(value);
    } else if (value.length > parts[existingIndex].length) {
      parts[existingIndex] = value;
    }
  }
  for (const candidate of [
    business.city,
    business.state,
    business.pinCode,
    business.country,
  ]) {
    const value = candidate?.trim();
    if (!value) continue;
    if (parts.some((part) => includesPlace(part, value))) continue;
    parts.push(value);
  }
  return parts.join(', ');
}

export function getVenueDirectionsUrl(
  business: Pick<
    BusinessSettings,
    'brandName' | 'landmark' | 'streetAddress' | 'city' | 'state' | 'googleBusinessProfileUrl'
  >,
): string {
  if (business.googleBusinessProfileUrl?.trim()) {
    return business.googleBusinessProfileUrl.trim();
  }
  const locationPart =
    business.landmark ||
    business.streetAddress ||
    'Near Sanskriti Public School & Engineering College, Rampur Tiraha, Khorabar';
  const parts = [business.brandName, locationPart].filter(Boolean);
  if (business.city && !parts.some((part) => includesPlace(part, business.city))) {
    parts.push(business.city);
  }
  if (business.state && !parts.some((part) => includesPlace(part, business.state))) {
    parts.push(business.state);
  }
  const query = parts.join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
