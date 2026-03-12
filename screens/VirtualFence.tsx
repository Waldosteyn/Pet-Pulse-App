import React, { useState, useEffect, useRef } from 'react';
import { Geofence } from '../types';
import { getCurrentPosition, requestNotificationPermission } from '../services/locationService';

interface VirtualFenceProps {
  onBack: () => void;
  geofence: Geofence;
  setGeofence: (fence: Geofence) => void;
}

const VirtualFence: React.FC<VirtualFenceProps> = ({ onBack, geofence, setGeofence }) => {
  const [radius, setRadius] = useState(geofence.radius);
  const [enabled, setEnabled] = useState(geofence.enabled);
  const [saved, setSaved] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const centerRef = useRef(geofence.center);

  useEffect(() => {
    if (!geofence.center.lat || !geofence.center.lng) {
      getCurrentPosition().then(pos => {
        centerRef.current = pos;
        initMap(pos);
      }).catch(() => {
        initMap(geofence.center);
      });
    } else {
      initMap(geofence.center);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const initMap = (center: { lat: number; lng: number }) => {
    if (!mapRef.current) return;
    const L = window.L;
    if (!L) return;

    const map = L.map(mapRef.current).setView([center.lat, center.lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const homeIcon = L.divIcon({
      className: 'home-marker',
      html: '<div style="width:40px;height:40px;border-radius:50%;border:4px solid #22c55e;background:white;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 12px rgba(0,0,0,0.3);cursor:grab">🏠</div>',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    const marker = L.marker([center.lat, center.lng], { icon: homeIcon, draggable: true }).addTo(map);
    const circle = L.circle([center.lat, center.lng], {
      radius: radius,
      color: '#22c55e',
      fillColor: '#22c55e',
      fillOpacity: 0.1,
      weight: 3,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      centerRef.current = { lat: pos.lat, lng: pos.lng };
      circle.setLatLng(pos);
    });

    mapInstanceRef.current = map;
    circleRef.current = circle;
    markerRef.current = marker;
  };

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.setRadius(radius);
    }
  }, [radius]);

  const handleSave = () => {
    setGeofence({ center: centerRef.current, radius, enabled });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleToggle = async () => {
    const newEnabled = !enabled;
    setEnabled(newEnabled);
    if (newEnabled) {
      await requestNotificationPermission();
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      <header className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-bold ml-2">Virtual Fence</h2>
        </div>
        <button onClick={handleSave} className={`font-bold px-3 py-1 rounded-lg transition-all ${saved ? 'text-white bg-green-500' : 'text-green-600 hover:bg-green-50'}`}>
          {saved ? 'Saved!' : 'Save'}
        </button>
      </header>

      <div className="flex-1 relative flex flex-col">
        <div className="flex-1 relative">
          <div ref={mapRef} className="absolute inset-0 z-0" />
          <div className="absolute top-3 left-3 z-[1000] bg-white px-3 py-1.5 rounded-full shadow text-xs font-bold text-gray-600">
            Drag pin to set center
          </div>
        </div>

        <div className="bg-white p-6 rounded-t-3xl shadow-2xl border-t border-gray-100 z-10 -mt-4">
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-800 text-lg">Perimeter Radius</h3>
              <span className="text-green-600 font-bold text-xl">{radius}m</span>
            </div>
            <input
              type="range"
              min="50"
              max="1000"
              step="10"
              value={radius}
              onChange={(e) => setRadius(parseInt(e.target.value))}
              className="w-full h-3 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-green-500"
            />
            <div className="flex justify-between text-xs text-gray-400 font-bold mt-2">
              <span>MIN (50m)</span>
              <span>MAX (1000m)</span>
            </div>
          </div>

          <div className="space-y-4">
            <button onClick={handleToggle} className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
              <div className="flex items-center space-x-3">
                <span className="text-xl">🔔</span>
                <div>
                  <p className="font-bold text-gray-800 text-sm">Escape Alert</p>
                  <p className="text-xs text-gray-500">Notify me immediately</p>
                </div>
              </div>
              <div className={`w-12 h-6 rounded-full relative transition-colors ${enabled ? 'bg-green-500' : 'bg-gray-300'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${enabled ? 'right-1' : 'left-1'}`}></div>
              </div>
            </button>

            <p className="text-xs text-center text-gray-400 px-4">
              {enabled
                ? 'You will receive a push notification if your pet leaves this area.'
                : 'Escape alerts are currently disabled. Enable them to get notified.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VirtualFence;
