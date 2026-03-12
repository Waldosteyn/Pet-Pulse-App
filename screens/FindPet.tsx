import React, { useState, useEffect, useRef } from 'react';
import { Pet } from '../types';
import { getCurrentPosition } from '../services/locationService';

interface FindPetProps {
  onBack: () => void;
  pets: Pet[];
}

const FindPet: React.FC<FindPetProps> = ({ onBack, pets }) => {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(pets[0] || null);
  const [userLocation, setUserLocation] = useState<{lat: number; lng: number} | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    getCurrentPosition().then(setUserLocation).catch(() => {
      setUserLocation({ lat: 34.0522, lng: -118.2437 });
    });
  }, []);

  useEffect(() => {
    if (!mapRef.current || !selectedPet) return;

    const L = window.L;
    if (!L) return;

    const petLoc = selectedPet.location || userLocation || { lat: 34.0522, lng: -118.2437 };

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([petLoc.lat, petLoc.lng], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);
    } else {
      mapInstanceRef.current.setView([petLoc.lat, petLoc.lng], 15);
    }

    if (markerRef.current) {
      markerRef.current.remove();
    }

    const icon = L.divIcon({
      className: 'custom-pet-marker',
      html: `<div style="width:48px;height:48px;border-radius:50%;border:4px solid #3b82f6;background:white;display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 4px 12px rgba(0,0,0,0.3)">
        ${selectedPet.type === 'Dog' ? '🐕' : selectedPet.type === 'Cat' ? '🐈' : selectedPet.type === 'Bird' ? '🐦' : '🐾'}
      </div>`,
      iconSize: [48, 48],
      iconAnchor: [24, 24],
    });

    markerRef.current = L.marker([petLoc.lat, petLoc.lng], { icon })
      .addTo(mapInstanceRef.current)
      .bindPopup(`<b>${selectedPet.name}</b><br/>${selectedPet.breed}`);

    if (userLocation) {
      L.circleMarker([userLocation.lat, userLocation.lng], {
        radius: 8,
        fillColor: '#3b82f6',
        fillOpacity: 1,
        color: 'white',
        weight: 3,
      }).addTo(mapInstanceRef.current);
    }

    return () => {
      // Cleanup handled by marker removal on next render
    };
  }, [selectedPet, userLocation]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const getLastSeenText = (pet: Pet): string => {
    if (!pet.location) return 'Location unknown';
    if (pet.trackerId) return 'Tracking active — live location';
    return `${pet.location.lat.toFixed(4)}, ${pet.location.lng.toFixed(4)}`;
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-100">
      <header className="p-4 bg-white border-b flex items-center justify-between z-10">
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-bold ml-2">Live Tracking</h2>
        </div>
        {selectedPet?.trackerId && (
          <div className="flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-full border border-green-100">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
            <span className="text-xs font-bold text-green-700">Online</span>
          </div>
        )}
        {selectedPet && !selectedPet.trackerId && (
          <div className="flex items-center space-x-2 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            <span className="text-xs font-bold text-gray-500">No Tracker</span>
          </div>
        )}
      </header>

      <div className="flex-1 relative overflow-hidden">
        <div ref={mapRef} className="absolute inset-0 z-0" />
      </div>

      <div className="bg-white p-6 rounded-t-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.12)] z-10 -mt-6">
        <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-6"></div>
        
        <div className="flex items-center space-x-4 overflow-x-auto pb-2">
          {pets.map(pet => (
            <button
              key={pet.id}
              onClick={() => setSelectedPet(pet)}
              className={`flex items-center space-x-3 p-3 rounded-2xl border transition-all min-w-[160px] ${selectedPet?.id === pet.id ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-100' : 'bg-gray-50 border-gray-100'}`}
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                {pet.photoUrl ? (
                  <img src={pet.photoUrl} className="w-full h-full object-cover" alt={pet.name} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lg">
                    {pet.type === 'Dog' ? '🐕' : pet.type === 'Cat' ? '🐈' : '🐾'}
                  </div>
                )}
              </div>
              <div className="text-left">
                <p className="font-bold text-sm text-gray-800">{pet.name}</p>
                <p className="text-[10px] text-gray-400 uppercase tracking-tight">{pet.trackerId ? 'Tracking active' : 'No tag linked'}</p>
              </div>
            </button>
          ))}
        </div>

        {selectedPet && (
          <div className="mt-6 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase">Status</h4>
              <p className="text-gray-800 font-medium text-sm">{getLastSeenText(selectedPet)}</p>
            </div>
            {selectedPet.location && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedPet.location.lat},${selectedPet.location.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-100 text-blue-600 px-4 py-2 rounded-xl font-bold text-sm"
              >
                Navigate
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Leaflet type declaration for window
declare global {
  interface Window {
    L: typeof import('leaflet');
  }
}

export default FindPet;
