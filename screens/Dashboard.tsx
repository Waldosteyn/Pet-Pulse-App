import React, { useEffect, useState } from 'react';
import { AppScreen, Pet, UserProfile } from '../types';
import { getLocationSummary } from '../services/googleMapsService';
import { getCurrentPosition } from '../services/locationService';

interface DashboardProps {
  onNavigate: (screen: AppScreen) => void;
  pets: Pet[];
  user: UserProfile | null;
  onSelectPet: (petId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, pets, user, onSelectPet }) => {
  const [locationSummary, setLocationSummary] = useState<string>('');

  const lostPets = pets.filter(p => p.isLost);
  const safePets = pets.filter(p => !p.isLost);

  useEffect(() => {
    getCurrentPosition()
      .then(pos => getLocationSummary(pos.lat, pos.lng))
      .then(summary => setLocationSummary(summary))
      .catch(() => setLocationSummary('Location unavailable'));
  }, []);

  const userInitials = user
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const menuItems = [
    { id: AppScreen.AMBER_ALERT, label: 'Amber Alert', icon: '🚨', color: 'bg-red-500' },
    { id: AppScreen.FIND_PET, label: 'Find My Pet', icon: '📍', color: 'bg-blue-500' },
    { id: AppScreen.REGISTER_USER, label: 'User Profile', icon: '👤', color: 'bg-teal-500' },
    { id: AppScreen.ADD_PET, label: 'Add Pets', icon: '🐾', color: 'bg-orange-500' },
    { id: AppScreen.PAIR_TRACKER, label: 'Pair Tracker', icon: '🔗', color: 'bg-indigo-500' },
    { id: AppScreen.VIRTUAL_FENCE, label: 'Virtual Fence', icon: '🌐', color: 'bg-green-500' },
    { id: AppScreen.PET_HEALTH, label: 'Pet Health', icon: '💊', color: 'bg-pink-500' },
    { id: AppScreen.ACTIVITY_LOG, label: 'Activity Log', icon: '📋', color: 'bg-purple-500' },
  ];

  return (
    <div className="flex-1 flex flex-col p-6 space-y-5 overflow-y-auto">
      <header className="flex justify-between items-center mt-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Pet Pulse</h2>
          <p className="text-gray-500 text-sm">
            Welcome back{user ? `, ${user.name.split(' ')[0]}` : ''}
          </p>
        </div>
        <button
          onClick={() => onNavigate(AppScreen.SETTINGS)}
          className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-500 font-bold text-sm"
        >
          {userInitials}
        </button>
      </header>

      {/* Status */}
      <div className={`${lostPets.length > 0 ? 'bg-red-50 border-red-100' : 'bg-orange-50 border-orange-100'} border rounded-2xl p-4 flex items-center justify-between`}>
        <div>
          <h3 className={`font-semibold ${lostPets.length > 0 ? 'text-red-800' : 'text-orange-800'}`}>Status Check</h3>
          {lostPets.length > 0 ? (
            <p className="text-sm text-red-700">{lostPets.length} {lostPets.length === 1 ? 'Pet' : 'Pets'} MISSING — {safePets.length} Safe</p>
          ) : (
            <p className="text-sm text-orange-700">{pets.length} {pets.length === 1 ? 'Pet' : 'Pets'} are Safe</p>
          )}
        </div>
        <div className={`w-3 h-3 ${lostPets.length > 0 ? 'bg-red-500' : 'bg-green-500'} rounded-full animate-pulse`}></div>
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-2 gap-3">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all active:scale-95 text-center space-y-2"
          >
            <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center text-xl shadow-lg`}>
              {item.icon}
            </div>
            <span className="font-semibold text-gray-700 text-xs">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Your Pets */}
      {pets.length > 0 && (
        <div>
          <h3 className="font-bold text-gray-800 mb-3">Your Pets</h3>
          <div className="flex space-x-4 overflow-x-auto pb-4">
            {pets.map(pet => (
              <button
                key={pet.id}
                onClick={() => { onSelectPet(pet.id); onNavigate(AppScreen.PET_HEALTH); }}
                className="min-w-[140px] bg-white rounded-2xl p-3 border border-gray-100 shadow-sm flex flex-col items-center relative"
              >
                {pet.isLost && (
                  <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full">LOST</div>
                )}
                <div className="w-16 h-16 rounded-full mb-2 overflow-hidden bg-gray-100">
                  {pet.photoUrl ? (
                    <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl text-gray-300">
                      {pet.type === 'Dog' ? '🐕' : pet.type === 'Cat' ? '🐈' : pet.type === 'Bird' ? '🐦' : '🐾'}
                    </div>
                  )}
                </div>
                <span className="font-medium text-gray-800">{pet.name}</span>
                <span className="text-xs text-gray-400 capitalize">{pet.breed}</span>
              </button>
            ))}
            <button
              onClick={() => onNavigate(AppScreen.ADD_PET)}
              className="min-w-[140px] bg-gray-100 rounded-2xl p-3 border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:text-orange-500 hover:border-orange-200 transition-colors"
            >
              <span className="text-2xl mb-1">+</span>
              <span className="text-xs font-medium uppercase tracking-wider">Add New</span>
            </button>
          </div>
        </div>
      )}

      {/* Location Info */}
      {locationSummary && (
        <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-4 border border-blue-100">
          <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2 flex items-center">
            <span className="mr-2">{"\u{1F4CD}"}</span> Your Location
          </h4>
          <p className="text-sm text-gray-700">{locationSummary}</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
