import React, { useState } from 'react';
import { AppSettings, UserProfile, AppScreen } from '../types';

interface SettingsProps {
  onBack: () => void;
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  user: UserProfile | null;
  onNavigate: (screen: AppScreen) => void;
  onLogout: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onBack, settings, onSaveSettings, user, onNavigate, onLogout }) => {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const toggle = (key: keyof AppSettings) => {
    const updated = { ...localSettings, [key]: !localSettings[key] };
    setLocalSettings(updated);
    onSaveSettings(updated);
  };

  const updateRadius = (val: number) => {
    const updated = { ...localSettings, amberAlertRadius: val };
    setLocalSettings(updated);
    onSaveSettings(updated);
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      <header className="p-4 border-b flex items-center">
        <button onClick={onBack} className="p-2 text-gray-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-xl font-bold ml-2">Settings</h2>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* User Profile Section */}
        <div className="p-6 border-b">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Account</h3>
          <button
            onClick={() => onNavigate(AppScreen.REGISTER_USER)}
            className="w-full flex items-center p-4 bg-gray-50 rounded-2xl"
          >
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-500 font-bold mr-4">
              {user ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?'}
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-gray-800">{user ? user.name : 'Not registered'}</p>
              <p className="text-xs text-gray-400">{user ? user.email : 'Tap to set up your profile'}</p>
            </div>
            <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>

        {/* Notifications */}
        <div className="p-6 border-b space-y-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Notifications</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800">Push Notifications</p>
              <p className="text-xs text-gray-400">Get alerts on your device</p>
            </div>
            <button
              onClick={() => toggle('notificationsEnabled')}
              className={`w-12 h-7 rounded-full transition-colors relative ${localSettings.notificationsEnabled ? 'bg-orange-500' : 'bg-gray-300'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow absolute top-1 transition-transform ${localSettings.notificationsEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800">Fence Breach Alerts</p>
              <p className="text-xs text-gray-400">Notify when pet leaves virtual fence</p>
            </div>
            <button
              onClick={() => toggle('fenceAlerts')}
              className={`w-12 h-7 rounded-full transition-colors relative ${localSettings.fenceAlerts ? 'bg-orange-500' : 'bg-gray-300'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow absolute top-1 transition-transform ${localSettings.fenceAlerts ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        {/* Amber Alert Radius */}
        <div className="p-6 border-b space-y-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Amber Alert</h3>
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-gray-800">Alert Radius</p>
              <span className="text-orange-500 font-bold">{localSettings.amberAlertRadius} km</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              step={5}
              value={localSettings.amberAlertRadius}
              onChange={e => updateRadius(parseInt(e.target.value))}
              className="w-full accent-orange-500"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>5 km</span>
              <span>100 km</span>
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="p-6 border-b space-y-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Appearance</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800">Dark Mode</p>
              <p className="text-xs text-gray-400">Toggle dark theme</p>
            </div>
            <button
              onClick={() => toggle('darkMode')}
              className={`w-12 h-7 rounded-full transition-colors relative ${localSettings.darkMode ? 'bg-orange-500' : 'bg-gray-300'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow absolute top-1 transition-transform ${localSettings.darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="p-6 space-y-4">
          <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider">Danger Zone</h3>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full py-3 bg-red-50 text-red-600 rounded-xl font-bold text-sm border border-red-100 active:scale-95 transition-all"
          >
            Clear All Data & Logout
          </button>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4">
            <h3 className="text-lg font-bold text-gray-800">Clear All Data?</h3>
            <p className="text-sm text-gray-500">This will delete all your pets, settings, and activity history. This cannot be undone.</p>
            <div className="flex space-x-3">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold text-sm">Cancel</button>
              <button onClick={onLogout} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold text-sm">Delete Everything</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
