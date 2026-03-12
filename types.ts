
export enum AppScreen {
  SPLASH = 'SPLASH',
  DASHBOARD = 'DASHBOARD',
  REGISTER_USER = 'REGISTER_USER',
  ADD_PET = 'ADD_PET',
  EDIT_PET = 'EDIT_PET',
  FIND_PET = 'FIND_PET',
  PAIR_TRACKER = 'PAIR_TRACKER',
  VIRTUAL_FENCE = 'VIRTUAL_FENCE',
  AMBER_ALERT = 'AMBER_ALERT',
  PET_HEALTH = 'PET_HEALTH',
  ACTIVITY_LOG = 'ACTIVITY_LOG',
  SETTINGS = 'SETTINGS',
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface Pet {
  id: string;
  name: string;
  type: string;
  breed: string;
  color: string;
  description: string;
  photoUrl?: string;
  trackerId?: string;
  isLost: boolean;
  location?: {
    lat: number;
    lng: number;
  };
  weightLog?: WeightEntry[];
  vetVisits?: VetVisit[];
  vaccinations?: Vaccination[];
}

export interface WeightEntry {
  date: string;
  weight: number;
  unit: 'kg' | 'lbs';
}

export interface VetVisit {
  id: string;
  date: string;
  reason: string;
  notes: string;
  vetName: string;
}

export interface Vaccination {
  id: string;
  name: string;
  date: string;
  nextDue?: string;
}

export interface Geofence {
  center: { lat: number; lng: number };
  radius: number; // in meters
  enabled: boolean;
}

export interface AmberAlert {
  id: string;
  petId: string;
  petName: string;
  timestamp: number;
  description: string;
  isActive: boolean;
  resolvedAt?: number;
  lastSeenLocation?: { lat: number; lng: number };
}

export interface ActivityEvent {
  id: string;
  type: 'pet_added' | 'pet_updated' | 'pet_deleted' | 'alert_triggered' | 'alert_resolved' | 'tracker_paired' | 'tracker_unpaired' | 'fence_updated' | 'fence_breach' | 'profile_updated' | 'weight_logged' | 'vet_visit' | 'vaccination' | 'settings_changed';
  message: string;
  timestamp: number;
  petId?: string;
  petName?: string;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  fenceAlerts: boolean;
  amberAlertRadius: number;
  darkMode: boolean;
}
