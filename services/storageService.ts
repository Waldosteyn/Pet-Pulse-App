import { Pet, UserProfile, Geofence, AmberAlert, ActivityEvent, AppSettings } from '../types';

const KEYS = {
  USER: 'petpulse_user',
  PETS: 'petpulse_pets',
  GEOFENCE: 'petpulse_geofence',
  ALERTS: 'petpulse_alerts',
  ACTIVITY: 'petpulse_activity',
  SETTINGS: 'petpulse_settings',
};

const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  fenceAlerts: true,
  amberAlertRadius: 30,
  darkMode: false,
};

const DEFAULT_GEOFENCE: Geofence = {
  center: { lat: 34.0522, lng: -118.2437 },
  radius: 100,
  enabled: true,
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // corrupted data, reset
  }
  return fallback;
}

function save<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// User
export function loadUser(): UserProfile | null {
  return load<UserProfile | null>(KEYS.USER, null);
}

export function saveUser(user: UserProfile): void {
  save(KEYS.USER, user);
}

// Pets
export function loadPets(): Pet[] {
  return load<Pet[]>(KEYS.PETS, []);
}

export function savePets(pets: Pet[]): void {
  save(KEYS.PETS, pets);
}

// Geofence
export function loadGeofence(): Geofence {
  return load<Geofence>(KEYS.GEOFENCE, DEFAULT_GEOFENCE);
}

export function saveGeofence(geofence: Geofence): void {
  save(KEYS.GEOFENCE, geofence);
}

// Amber Alerts
export function loadAlerts(): AmberAlert[] {
  return load<AmberAlert[]>(KEYS.ALERTS, []);
}

export function saveAlerts(alerts: AmberAlert[]): void {
  save(KEYS.ALERTS, alerts);
}

// Activity Log
export function loadActivity(): ActivityEvent[] {
  return load<ActivityEvent[]>(KEYS.ACTIVITY, []);
}

export function saveActivity(events: ActivityEvent[]): void {
  save(KEYS.ACTIVITY, events);
}

export function addActivity(event: Omit<ActivityEvent, 'id' | 'timestamp'>): ActivityEvent {
  const newEvent: ActivityEvent = {
    ...event,
    id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
    timestamp: Date.now(),
  };
  const events = loadActivity();
  events.unshift(newEvent);
  // Keep last 200 events
  if (events.length > 200) events.length = 200;
  saveActivity(events);
  return newEvent;
}

// Settings
export function loadSettings(): AppSettings {
  return load<AppSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(settings: AppSettings): void {
  save(KEYS.SETTINGS, settings);
}
