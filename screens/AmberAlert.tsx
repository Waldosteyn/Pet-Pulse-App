
import React, { useState } from 'react';
import { Pet, AmberAlert } from '../types';
import { generateAlertDescription } from '../services/googleMapsService';

interface AmberAlertProps {
  onBack: () => void;
  pets: Pet[];
  setPets: React.Dispatch<React.SetStateAction<Pet[]>>;
  onAlertTriggered: (alert: AmberAlert) => void;
  onAlertResolved: (petName: string) => void;
  alerts: AmberAlert[];
  setAlerts: React.Dispatch<React.SetStateAction<AmberAlert[]>>;
}

const fmtTime = (ts: number) => {
  const d = new Date(ts);
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const PetAvatar: React.FC<{ pet: Pet; className?: string }> = ({ pet, className = 'w-12 h-12' }) => (
  <div className={`${className} rounded-full overflow-hidden bg-gray-200 flex-shrink-0`}>
    {pet.photoUrl ? (
      <img src={pet.photoUrl} className="w-full h-full object-cover" alt={pet.name} />
    ) : (
      <div className="w-full h-full flex items-center justify-center text-xl">
        {pet.type === 'Dog' ? '🐕' : pet.type === 'Cat' ? '🐈' : '🐾'}
      </div>
    )}
  </div>
);

const AmberAlertScreen: React.FC<AmberAlertProps> = ({ onBack, pets, setPets, onAlertTriggered, onAlertResolved, alerts, setAlerts }) => {
  const [step, setStep] = useState<'SELECT' | 'CONFIRM' | 'ALERT_ACTIVE'>('SELECT');
  const [selectedPetId, setSelectedPetId] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentAlert, setCurrentAlert] = useState<AmberAlert | null>(null);

  const activeAlerts = alerts.filter(a => a.isActive);

  const handleTrigger = async () => {
    setIsGenerating(true);
    const pet = pets.find(p => p.id === selectedPetId);
    if (pet) {
      const desc = await generateAlertDescription(pet, pet.location);
      const newAlert: AmberAlert = {
        id: Date.now().toString(),
        petId: pet.id,
        petName: pet.name,
        timestamp: Date.now(),
        description: desc,
        isActive: true,
        lastSeenLocation: pet.location,
      };
      setAlerts(prev => [newAlert, ...prev]);
      setCurrentAlert(newAlert);
      setPets(prev => prev.map(p => p.id === selectedPetId ? { ...p, isLost: true } : p));
      onAlertTriggered(newAlert);
      setStep('ALERT_ACTIVE');
    }
    setIsGenerating(false);
  };

  const handleResolve = (alertId: string) => {
    const found = alerts.find(a => a.id === alertId);
    if (found) {
      setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, isActive: false, resolvedAt: Date.now() } : a));
      setPets(prev => prev.map(p => p.id === found.petId ? { ...p, isLost: false } : p));
      onAlertResolved(found.petName);
    }
    setStep('SELECT');
    setCurrentAlert(null);
  };

  const handleShare = (alertData: AmberAlert) => {
    const lines = [
      'PET AMBER ALERT',
      '',
      alertData.description,
      '',
      'Last seen: ' + new Date(alertData.timestamp).toLocaleString(),
    ];
    if (alertData.lastSeenLocation) {
      lines.push('Location: ' + alertData.lastSeenLocation.lat.toFixed(4) + ', ' + alertData.lastSeenLocation.lng.toFixed(4));
    }
    lines.push('', 'Please share and help find ' + alertData.petName + '!');
    const text = lines.join('\n');
    if (navigator.share) {
      navigator.share({ title: 'Missing Pet: ' + alertData.petName, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => window.alert('Alert copied to clipboard!'));
    }
  };

  const selectedPet = pets.find(p => p.id === selectedPetId);

  return (
    <div className="flex-1 flex flex-col bg-white">
      <header className={`p-4 flex items-center ${step === 'ALERT_ACTIVE' ? 'bg-red-500 text-white' : 'border-b'}`}>
        <button onClick={onBack} className="p-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-xl font-bold ml-2">Amber Alert</h2>
      </header>

      {step === 'SELECT' && (
        <div className="p-6 flex-1 space-y-6 overflow-y-auto">
          <div className="text-center space-y-2">
            <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center text-4xl mx-auto shadow-inner">🚨</div>
            <h3 className="text-2xl font-bold text-gray-800">Lost a Pet?</h3>
            <p className="text-gray-500">Triggering an Amber Alert sends a notification to all users within a 30km radius.</p>
          </div>

          {activeAlerts.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-red-500 uppercase">Active Alerts</h4>
              {activeAlerts.map(a => (
                <div key={a.id} className="bg-red-50 border border-red-100 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-red-800">{a.petName}</span>
                    <span className="text-xs text-red-500">{fmtTime(a.timestamp)}</span>
                  </div>
                  <p className="text-sm text-red-700 mb-3 italic">{a.description.slice(0, 120)}...</p>
                  <div className="flex space-x-2">
                    <button onClick={() => handleResolve(a.id)} className="flex-1 py-2 bg-green-500 text-white rounded-xl text-sm font-bold">Found!</button>
                    <button onClick={() => handleShare(a)} className="flex-1 py-2 bg-red-100 text-red-600 rounded-xl text-sm font-bold">Share</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-gray-400 uppercase">Report a missing pet</h4>
            <div className="grid grid-cols-1 gap-3">
              {pets.filter(p => !p.isLost).map(pet => (
                <button
                  key={pet.id}
                  onClick={() => { setSelectedPetId(pet.id); setStep('CONFIRM'); }}
                  className="flex items-center p-4 bg-gray-50 border border-gray-100 rounded-2xl hover:border-red-200 hover:bg-red-50 transition-all group"
                >
                  <PetAvatar pet={pet} />
                  <div className="flex-1 text-left ml-4">
                    <p className="font-bold text-gray-800">{pet.name}</p>
                    <p className="text-xs text-gray-500">{pet.breed} - {pet.color}</p>
                  </div>
                </button>
              ))}
              {pets.filter(p => !p.isLost).length === 0 && (
                <p className="text-center text-gray-400 py-8">All pets are currently reported as missing.</p>
              )}
            </div>
          </div>

          {alerts.filter(a => !a.isActive).length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-400 uppercase">Past Alerts</h4>
              {alerts.filter(a => !a.isActive).slice(0, 5).map(a => (
                <div key={a.id} className="bg-gray-50 border border-gray-100 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-gray-700 text-sm">{a.petName}</span>
                    <p className="text-xs text-gray-400">{fmtTime(a.timestamp)}</p>
                  </div>
                  <span className="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded-full">Resolved</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 'CONFIRM' && selectedPet && (
        <div className="p-6 flex-1 flex flex-col items-center space-y-8">
          <div className="text-center space-y-4">
            <div className="relative inline-block">
              <PetAvatar pet={selectedPet} className="w-32 h-32 rounded-3xl" />
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full border-4 border-white"></div>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">Confirm Alert</h3>
              <p className="text-gray-500">Broadcast alert for <span className="font-bold text-red-500">{selectedPet.name}</span>?</p>
            </div>
          </div>

          <div className="w-full bg-red-50 p-5 rounded-2xl border border-red-100">
            <h4 className="text-red-800 font-bold mb-2">This will:</h4>
            <ul className="text-red-700 text-sm space-y-2 list-disc pl-4">
              <li>Broadcast to users in 30km radius</li>
              <li>Update status to MISSING</li>
              <li>Generate a geo-tagged alert description</li>
              {selectedPet.trackerId && <li>Enable high-priority tag pinging</li>}
            </ul>
          </div>

          <div className="w-full mt-auto space-y-3">
            <button
              onClick={handleTrigger}
              disabled={isGenerating}
              className="w-full bg-red-600 text-white font-bold py-5 rounded-2xl shadow-xl shadow-red-200 active:scale-95 transition-all flex items-center justify-center"
            >
              {isGenerating ? (
                <span className="flex items-center">
                  <svg className="animate-spin h-5 w-5 mr-3 border-t-2 border-white rounded-full" viewBox="0 0 24 24"></svg>
                  Generating Report...
                </span>
              ) : 'TRIGGER AMBER ALERT'}
            </button>
            <button onClick={() => setStep('SELECT')} className="w-full py-4 text-gray-500 font-bold">Cancel</button>
          </div>
        </div>
      )}

      {step === 'ALERT_ACTIVE' && currentAlert && selectedPet && (
        <div className="flex-1 bg-red-600 p-8 flex flex-col text-white overflow-y-auto">
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-36 h-36 bg-white p-2 rounded-3xl shadow-2xl rotate-3 relative overflow-hidden">
              <PetAvatar pet={selectedPet} className="w-full h-full rounded-2xl" />
              <div className="absolute inset-0 bg-red-500/20"></div>
              <div className="absolute bottom-2 right-2 bg-red-600 text-[10px] font-black px-2 py-1 rounded">MISSING</div>
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-black italic tracking-tighter">ALERT ACTIVE</h2>
              <p className="text-red-100 text-sm">{fmtTime(currentAlert.timestamp)}</p>
            </div>

            <div className="bg-white/10 p-4 rounded-2xl text-left border border-white/20 w-full">
              <p className="text-xs font-bold uppercase tracking-widest text-red-200 mb-2">Alert Description:</p>
              <p className="text-sm italic leading-relaxed">{currentAlert.description}</p>
            </div>

            {currentAlert.lastSeenLocation && (
              <div className="bg-white/10 p-3 rounded-2xl text-center w-full">
                <span className="text-xs font-bold uppercase text-red-200">Last Known Location</span>
                <p className="font-mono text-sm mt-1">{currentAlert.lastSeenLocation.lat.toFixed(4)}, {currentAlert.lastSeenLocation.lng.toFixed(4)}</p>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-3">
            <button onClick={() => handleShare(currentAlert)} className="w-full bg-white/20 text-white font-bold py-4 rounded-2xl border border-white/30 active:scale-95 transition-all">
              Share Alert
            </button>
            <button onClick={() => handleResolve(currentAlert.id)} className="w-full bg-white text-red-600 font-bold py-4 rounded-2xl shadow-xl active:scale-95 transition-all">
              I Found My Pet!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AmberAlertScreen;
