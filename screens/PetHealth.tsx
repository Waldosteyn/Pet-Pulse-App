import React, { useState } from 'react';
import { Pet, WeightEntry, VetVisit, Vaccination } from '../types';

interface PetHealthProps {
  onBack: () => void;
  pet: Pet;
  onUpdatePet: (pet: Pet) => void;
  onNavigateEdit: () => void;
}

const PetHealth: React.FC<PetHealthProps> = ({ onBack, pet, onUpdatePet, onNavigateEdit }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'weight' | 'vet' | 'vaccines'>('overview');
  const [showAddWeight, setShowAddWeight] = useState(false);
  const [showAddVet, setShowAddVet] = useState(false);
  const [showAddVax, setShowAddVax] = useState(false);

  const [newWeight, setNewWeight] = useState({ weight: '', unit: 'kg' as 'kg' | 'lbs' });
  const [newVet, setNewVet] = useState({ reason: '', notes: '', vetName: '' });
  const [newVax, setNewVax] = useState({ name: '', nextDue: '' });

  const addWeight = () => {
    if (!newWeight.weight) return;
    const entry: WeightEntry = {
      date: new Date().toISOString().split('T')[0],
      weight: parseFloat(newWeight.weight),
      unit: newWeight.unit,
    };
    onUpdatePet({ ...pet, weightLog: [entry, ...(pet.weightLog || [])] });
    setNewWeight({ weight: '', unit: 'kg' });
    setShowAddWeight(false);
  };

  const addVetVisit = () => {
    if (!newVet.reason) return;
    const visit: VetVisit = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      reason: newVet.reason,
      notes: newVet.notes,
      vetName: newVet.vetName,
    };
    onUpdatePet({ ...pet, vetVisits: [visit, ...(pet.vetVisits || [])] });
    setNewVet({ reason: '', notes: '', vetName: '' });
    setShowAddVet(false);
  };

  const addVaccination = () => {
    if (!newVax.name) return;
    const vax: Vaccination = {
      id: Date.now().toString(),
      name: newVax.name,
      date: new Date().toISOString().split('T')[0],
      nextDue: newVax.nextDue || undefined,
    };
    onUpdatePet({ ...pet, vaccinations: [vax, ...(pet.vaccinations || [])] });
    setNewVax({ name: '', nextDue: '' });
    setShowAddVax(false);
  };

  const tabs = [
    { key: 'overview' as const, label: 'Overview' },
    { key: 'weight' as const, label: 'Weight' },
    { key: 'vet' as const, label: 'Vet Visits' },
    { key: 'vaccines' as const, label: 'Vaccines' },
  ];

  return (
    <div className="flex-1 flex flex-col bg-white">
      <header className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-bold ml-2">{pet.name}</h2>
        </div>
        <button onClick={onNavigateEdit} className="text-orange-500 font-bold text-sm px-3 py-1">Edit</button>
      </header>

      <div className="p-6 flex items-center space-x-4 bg-gradient-to-r from-pink-50 to-orange-50">
        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-200 flex-shrink-0">
          {pet.photoUrl ? (
            <img src={pet.photoUrl} className="w-full h-full object-cover" alt={pet.name} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl">
              {pet.type === 'Dog' ? '\u{1F415}' : pet.type === 'Cat' ? '\u{1F408}' : '\u{1F43E}'}
            </div>
          )}
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-800">{pet.name}</h3>
          <p className="text-sm text-gray-500">{pet.breed} &bull; {pet.color}</p>
          <div className="flex items-center mt-1 space-x-2">
            {pet.trackerId && (
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">{pet.trackerId}</span>
            )}
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${pet.isLost ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {pet.isLost ? 'MISSING' : 'Safe'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex border-b">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider ${activeTab === t.key ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-400'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-2xl p-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Description</h4>
              <p className="text-gray-700 text-sm">{pet.description}</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-pink-50 rounded-xl p-3 text-center">
                <span className="text-2xl block mb-1">{'\u2696\uFE0F'}</span>
                <span className="text-xs font-bold text-gray-600">
                  {pet.weightLog && pet.weightLog[0] ? pet.weightLog[0].weight + ' ' + pet.weightLog[0].unit : 'No data'}
                </span>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <span className="text-2xl block mb-1">{'\u{1FA7A}'}</span>
                <span className="text-xs font-bold text-gray-600">{(pet.vetVisits?.length || 0)} visits</span>
              </div>
              <div className="bg-green-50 rounded-xl p-3 text-center">
                <span className="text-2xl block mb-1">{'\u{1F489}'}</span>
                <span className="text-xs font-bold text-gray-600">{(pet.vaccinations?.length || 0)} vaccines</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'weight' && (
          <div className="space-y-4">
            <button onClick={() => setShowAddWeight(true)} className="w-full py-3 bg-pink-500 text-white rounded-xl font-bold text-sm active:scale-95 transition-all">
              + Log Weight
            </button>
            {showAddWeight && (
              <div className="bg-pink-50 rounded-2xl p-4 space-y-3">
                <div className="flex space-x-3">
                  <input type="number" step="0.1" placeholder="Weight" value={newWeight.weight} onChange={e => setNewWeight({ ...newWeight, weight: e.target.value })} className="flex-1 p-3 bg-white border rounded-xl" />
                  <select value={newWeight.unit} onChange={e => setNewWeight({ ...newWeight, unit: e.target.value as 'kg' | 'lbs' })} className="p-3 bg-white border rounded-xl">
                    <option value="kg">kg</option>
                    <option value="lbs">lbs</option>
                  </select>
                </div>
                <div className="flex space-x-2">
                  <button onClick={addWeight} className="flex-1 py-2 bg-pink-500 text-white rounded-xl font-bold text-sm">Save</button>
                  <button onClick={() => setShowAddWeight(false)} className="flex-1 py-2 bg-gray-200 text-gray-600 rounded-xl font-bold text-sm">Cancel</button>
                </div>
              </div>
            )}
            {(pet.weightLog || []).map((w, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-500">{w.date}</span>
                <span className="font-bold text-gray-800">{w.weight} {w.unit}</span>
              </div>
            ))}
            {(!pet.weightLog || pet.weightLog.length === 0) && !showAddWeight && (
              <p className="text-center text-gray-400 py-8">No weight records yet.</p>
            )}
          </div>
        )}

        {activeTab === 'vet' && (
          <div className="space-y-4">
            <button onClick={() => setShowAddVet(true)} className="w-full py-3 bg-blue-500 text-white rounded-xl font-bold text-sm active:scale-95 transition-all">
              + Add Vet Visit
            </button>
            {showAddVet && (
              <div className="bg-blue-50 rounded-2xl p-4 space-y-3">
                <input placeholder="Reason for visit" value={newVet.reason} onChange={e => setNewVet({ ...newVet, reason: e.target.value })} className="w-full p-3 bg-white border rounded-xl" />
                <input placeholder="Vet name" value={newVet.vetName} onChange={e => setNewVet({ ...newVet, vetName: e.target.value })} className="w-full p-3 bg-white border rounded-xl" />
                <textarea placeholder="Notes" rows={2} value={newVet.notes} onChange={e => setNewVet({ ...newVet, notes: e.target.value })} className="w-full p-3 bg-white border rounded-xl" />
                <div className="flex space-x-2">
                  <button onClick={addVetVisit} className="flex-1 py-2 bg-blue-500 text-white rounded-xl font-bold text-sm">Save</button>
                  <button onClick={() => setShowAddVet(false)} className="flex-1 py-2 bg-gray-200 text-gray-600 rounded-xl font-bold text-sm">Cancel</button>
                </div>
              </div>
            )}
            {(pet.vetVisits || []).map(v => (
              <div key={v.id} className="bg-gray-50 rounded-xl p-4">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-gray-800 text-sm">{v.reason}</span>
                  <span className="text-xs text-gray-400">{v.date}</span>
                </div>
                {v.vetName && <p className="text-xs text-gray-500">Dr. {v.vetName}</p>}
                {v.notes && <p className="text-xs text-gray-600 mt-1">{v.notes}</p>}
              </div>
            ))}
            {(!pet.vetVisits || pet.vetVisits.length === 0) && !showAddVet && (
              <p className="text-center text-gray-400 py-8">No vet visits recorded.</p>
            )}
          </div>
        )}

        {activeTab === 'vaccines' && (
          <div className="space-y-4">
            <button onClick={() => setShowAddVax(true)} className="w-full py-3 bg-green-500 text-white rounded-xl font-bold text-sm active:scale-95 transition-all">
              + Add Vaccination
            </button>
            {showAddVax && (
              <div className="bg-green-50 rounded-2xl p-4 space-y-3">
                <input placeholder="Vaccine name" value={newVax.name} onChange={e => setNewVax({ ...newVax, name: e.target.value })} className="w-full p-3 bg-white border rounded-xl" />
                <input type="date" placeholder="Next due" value={newVax.nextDue} onChange={e => setNewVax({ ...newVax, nextDue: e.target.value })} className="w-full p-3 bg-white border rounded-xl" />
                <div className="flex space-x-2">
                  <button onClick={addVaccination} className="flex-1 py-2 bg-green-500 text-white rounded-xl font-bold text-sm">Save</button>
                  <button onClick={() => setShowAddVax(false)} className="flex-1 py-2 bg-gray-200 text-gray-600 rounded-xl font-bold text-sm">Cancel</button>
                </div>
              </div>
            )}
            {(pet.vaccinations || []).map(v => (
              <div key={v.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <span className="font-bold text-gray-800 text-sm">{v.name}</span>
                  <p className="text-xs text-gray-400">{v.date}</p>
                </div>
                {v.nextDue && <span className="text-xs text-orange-600 font-bold bg-orange-50 px-2 py-1 rounded-full">Due: {v.nextDue}</span>}
              </div>
            ))}
            {(!pet.vaccinations || pet.vaccinations.length === 0) && !showAddVax && (
              <p className="text-center text-gray-400 py-8">No vaccinations recorded.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PetHealth;
