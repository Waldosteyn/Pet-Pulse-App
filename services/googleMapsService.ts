import { Pet } from '../types';

const getApiKey = (): string => {
  return (typeof process !== 'undefined' && process.env && process.env.GOOGLE_MAPS_API_KEY) || '';
};

export interface GeocodingResult {
  lat: number;
  lng: number;
  formattedAddress: string;
}

export interface ReverseGeocodingResult {
  formattedAddress: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  country?: string;
}

export async function reverseGeocode(lat: number, lng: number): Promise<ReverseGeocodingResult> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      formattedAddress: lat.toFixed(4) + ', ' + lng.toFixed(4),
    };
  }
  try {
    const url = 'https://maps.googleapis.com/maps/api/geocode/json?latlng=' + lat + ',' + lng + '&key=' + apiKey;
    const res = await fetch(url);
    const data = await res.json() as {
      status: string;
      results: Array<{
        formatted_address: string;
        address_components: Array<{
          long_name: string;
          types: string[];
        }>;
      }>;
    };
    if (data.status === 'OK' && data.results.length > 0) {
      const result = data.results[0];
      const components = result.address_components;
      const find = (type: string) => components.find(c => c.types.includes(type))?.long_name;
      return {
        formattedAddress: result.formatted_address,
        neighborhood: find('neighborhood') || find('sublocality'),
        city: find('locality'),
        state: find('administrative_area_level_1'),
        country: find('country'),
      };
    }
    return { formattedAddress: lat.toFixed(4) + ', ' + lng.toFixed(4) };
  } catch {
    return { formattedAddress: lat.toFixed(4) + ', ' + lng.toFixed(4) };
  }
}

export async function geocodeAddress(address: string): Promise<GeocodingResult | null> {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  try {
    const url = 'https://maps.googleapis.com/maps/api/geocode/json?address=' + encodeURIComponent(address) + '&key=' + apiKey;
    const res = await fetch(url);
    const data = await res.json() as {
      status: string;
      results: Array<{
        formatted_address: string;
        geometry: {
          location: { lat: number; lng: number };
        };
      }>;
    };
    if (data.status === 'OK' && data.results.length > 0) {
      const loc = data.results[0].geometry.location;
      return {
        lat: loc.lat,
        lng: loc.lng,
        formattedAddress: data.results[0].formatted_address,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function generateAlertDescription(pet: Pet, location?: { lat: number; lng: number }): Promise<string> {
  let locationStr = 'unknown location';
  if (location) {
    const geo = await reverseGeocode(location.lat, location.lng);
    locationStr = geo.formattedAddress;
  }
  const parts = [
    'MISSING PET ALERT: ' + pet.name,
    pet.type + ' - ' + pet.breed,
    'Color: ' + pet.color,
    pet.description ? 'Description: ' + pet.description : '',
    'Last seen near: ' + locationStr,
    'If you see ' + pet.name + ', please contact the owner immediately.',
  ].filter(Boolean);
  return parts.join('. ');
}

export async function getLocationSummary(lat: number, lng: number): Promise<string> {
  const geo = await reverseGeocode(lat, lng);
  if (geo.neighborhood && geo.city) {
    return geo.neighborhood + ', ' + geo.city;
  }
  if (geo.city && geo.state) {
    return geo.city + ', ' + geo.state;
  }
  return geo.formattedAddress;
}
