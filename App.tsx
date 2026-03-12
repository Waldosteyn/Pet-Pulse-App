import React, { useState, useEffect, useCallback } from 'react';
import { AppScreen, UserProfile, Pet, Geofence, AmberAlert, ActivityEvent, AppSettings } from './types';
import { loadUser, saveUser, loadPets, savePets, loadGeofence, saveGeofence, loadAlerts, saveAlerts, loadActivity, addActivity, loadSettings, saveSettings } from './services/storageService';
import SplashScreen from './screens/SplashScreen';
import Dashboard from './screens/Dashboard';
import RegisterUser from './screens/RegisterUser';
import AddPet from './screens/AddPet';
import EditPet from './screens/EditPet';
import FindPet from './screens/FindPet';
import PairTracker from './screens/PairTracker';
import VirtualFence from './screens/VirtualFence';
import AmberAlertScreen from './screens/AmberAlert';
import PetHealth from './screens/PetHealth';
import ActivityLog from './screens/ActivityLog';
import Settings from './screens/Settings';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(AppScreen.SPLASH);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [geofence, setGeofence] = useState<Geofence>({ center: { lat: 34.0522, lng: -118.2437 }, radius: 100, enabled: true });
  const [alerts, setAlerts] = useState<AmberAlert[]>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [settings, setSettings] = useState<AppSettings>({ notificationsEnabled: true, fenceAlerts: true, amberAlertRadius: 30, darkMode: false });
  const [selectedPetId, setSelectedPetId] = useState<string>('');

  // Load persisted state on mount
  useEffect(() => {
    setUser(loadUser());
    setPets(loadPets());
    setGeofence(loadGeofence());
    setAlerts(loadAlerts());
    setActivity(loadActivity());
    setSettings(loadSettings());
  }, []);

  // Persist state on change
  useEffect(() => { if (user) saveUser(user); }, [user]);
  useEffect(() => { savePets(pets); }, [pets]);
  useEffect(() => { saveGeofence(geofence); }, [geofence]);
  useEffect(() => { saveAlerts(alerts); }, [alerts]);
  useEffect(() => { saveSettings(settings); }, [settings]);

  // Splash timer — navigate to registration if no user, otherwise dashboard
  useEffect(() => {
    if (currentScreen === AppScreen.SPLASH) {
      const timer = setTimeout(() => {
        const savedUser = loadUser();
        setCurrentScreen(savedUser ? AppScreen.DASHBOARD : AppScreen.REGISTER_USER);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  const handleNavigate = useCallback((screen: AppScreen) => {
    setCurrentScreen(screen);
  }, []);

  const logActivity = useCallback((type: ActivityEvent['type'], message: string, petId?: string, petName?: string) => {
    addActivity({ type, message, petId, petName });
    setActivity(loadActivity());
  }, []);

  // Pet CRUD
  const handleAddPet = useCallback((pet: Pet) => {
    setPets(prev => [...prev, pet]);
    logActivity('pet_added', 'Added new pet: ' + pet.name, pet.id, pet.name);
  }, [logActivity]);

  const handleUpdatePet = useCallback((updated: Pet) => {
    setPets(prev => prev.map(p => p.id === updated.id ? updated : p));
    logActivity('pet_updated', 'Updated pet: ' + updated.name, updated.id, updated.name);
  }, [logActivity]);

  const handleDeletePet = useCallback((petId: string) => {
    const pet = pets.find(p => p.id === petId);
    setPets(prev => prev.filter(p => p.id !== petId));
    if (pet) logActivity('pet_deleted', 'Removed pet: ' + pet.name, petId, pet.name);
    handleNavigate(AppScreen.DASHBOARD);
  }, [pets, logActivity, handleNavigate]);

  // User
  const handleSaveUser = useCallback((u: UserProfile) => {
    setUser(u);
    logActivity('profile_updated', 'Updated profile');
    handleNavigate(AppScreen.DASHBOARD);
  }, [logActivity, handleNavigate]);

  // Geofence
  const handleSetGeofence = useCallback((gf: Geofence) => {
    setGeofence(gf);
    logActivity('fence_updated', 'Updated virtual fence (radius: ' + gf.radius + 'm)');
  }, [logActivity]);

  // Tracker
  const handleSetPetsFromTracker = useCallback((updater: React.SetStateAction<Pet[]>) => {
    setPets(updater);
  }, []);

  // Amber Alerts
  const handleAlertTriggered = useCallback((alert: AmberAlert) => {
    logActivity('alert_triggered', 'Amber Alert triggered for ' + alert.petName, alert.petId, alert.petName);
  }, [logActivity]);

  const handleAlertResolved = useCallback((petName: string) => {
    logActivity('alert_resolved', petName + ' has been found!');
  }, [logActivity]);

  // Settings
  const handleSaveSettings = useCallback((s: AppSettings) => {
    setSettings(s);
    logActivity('settings_changed', 'Settings updated');
  }, [logActivity]);

  // Logout
  const handleLogout = useCallback(() => {
    localStorage.clear();
    setUser(null);
    setPets([]);
    setAlerts([]);
    setActivity([]);
    setGeofence({ center: { lat: 34.0522, lng: -118.2437 }, radius: 100, enabled: true });
    setSettings({ notificationsEnabled: true, fenceAlerts: true, amberAlertRadius: 30, darkMode: false });
    setCurrentScreen(AppScreen.REGISTER_USER);
  }, []);

  const selectedPet = pets.find(p => p.id === selectedPetId);

  const renderScreen = () => {
    switch (currentScreen) {
      case AppScreen.SPLASH:
        return <SplashScreen />;

      case AppScreen.DASHBOARD:
        return (
          <Dashboard
            onNavigate={handleNavigate}
            pets={pets}
            user={user}
            onSelectPet={setSelectedPetId}
          />
        );

      case AppScreen.REGISTER_USER:
        return (
          <RegisterUser
            onBack={() => handleNavigate(AppScreen.DASHBOARD)}
            onSave={handleSaveUser}
            initialData={user}
          />
        );

      case AppScreen.ADD_PET:
        return (
          <AddPet
            onBack={() => handleNavigate(AppScreen.DASHBOARD)}
            onAdd={handleAddPet}
          />
        );

      case AppScreen.EDIT_PET:
        return selectedPet ? (
          <EditPet
            onBack={() => handleNavigate(AppScreen.PET_HEALTH)}
            pet={selectedPet}
            onSave={handleUpdatePet}
            onDelete={handleDeletePet}
          />
        ) : (
          <Dashboard onNavigate={handleNavigate} pets={pets} user={user} onSelectPet={setSelectedPetId} />
        );

      case AppScreen.FIND_PET:
        return (
          <FindPet
            onBack={() => handleNavigate(AppScreen.DASHBOARD)}
            pets={pets}
          />
        );

      case AppScreen.PAIR_TRACKER:
        return (
          <PairTracker
            onBack={() => handleNavigate(AppScreen.DASHBOARD)}
            pets={pets}
            setPets={handleSetPetsFromTracker}
          />
        );

      case AppScreen.VIRTUAL_FENCE:
        return (
          <VirtualFence
            onBack={() => handleNavigate(AppScreen.DASHBOARD)}
            geofence={geofence}
            setGeofence={handleSetGeofence}
          />
        );

      case AppScreen.AMBER_ALERT:
        return (
          <AmberAlertScreen
            onBack={() => handleNavigate(AppScreen.DASHBOARD)}
            pets={pets}
            setPets={setPets}
            onAlertTriggered={handleAlertTriggered}
            onAlertResolved={handleAlertResolved}
            alerts={alerts}
            setAlerts={setAlerts}
          />
        );

      case AppScreen.PET_HEALTH:
        return selectedPet ? (
          <PetHealth
            onBack={() => handleNavigate(AppScreen.DASHBOARD)}
            pet={selectedPet}
            onUpdatePet={handleUpdatePet}
            onNavigateEdit={() => handleNavigate(AppScreen.EDIT_PET)}
          />
        ) : (
          <Dashboard onNavigate={handleNavigate} pets={pets} user={user} onSelectPet={setSelectedPetId} />
        );

      case AppScreen.ACTIVITY_LOG:
        return (
          <ActivityLog
            onBack={() => handleNavigate(AppScreen.DASHBOARD)}
            events={activity}
          />
        );

      case AppScreen.SETTINGS:
        return (
          <Settings
            onBack={() => handleNavigate(AppScreen.DASHBOARD)}
            settings={settings}
            onSaveSettings={handleSaveSettings}
            user={user}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        );

      default:
        return <Dashboard onNavigate={handleNavigate} pets={pets} user={user} onSelectPet={setSelectedPetId} />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50 shadow-xl overflow-hidden relative flex flex-col">
      {renderScreen()}
    </div>
  );
};

export default App;
