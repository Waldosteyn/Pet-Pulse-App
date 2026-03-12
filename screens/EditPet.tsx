import React, { useState, useRef } from 'react';
import { Pet } from '../types';

interface EditPetProps {
  onBack: () => void;
  pet: Pet;
  onSave: (pet: Pet) => void;
  onDelete: (petId: string) => void;
}

const EditPet: React.FC<EditPetProps> = ({ onBack, pet, onSave, onDelete }) => {
  const [formData, setFormData] = useState({
    name: pet.name,
    type: pet.type,
    breed: pet.breed,
    color: pet.color,
    description: pet.description,
  });
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(pet.photoUrl);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Photo must be under 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhotoUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...pet, ...formData, photoUrl });
    onBack();
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      <header className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-bold ml-2">Edit {pet.name}</h2>
        </div>
        <button onClick={() => setShowDeleteConfirm(true)} className="text-red-500 text-sm font-bold px-3 py-1">
          Delete
        </button>
      </header>

      {showDeleteConfirm && (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4">
            <h3 className="text-xl font-bold text-gray-800">Delete {pet.name}?</h3>
            <p className="text-gray-500 text-sm">This action cannot be undone. All health records for this pet will also be removed.</p>
            <div className="flex space-x-3">
              <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 py-3 rounded-xl border border-gray-200 font-bold text-gray-600">
                Cancel
              </button>
              <button onClick={() => { onDelete(pet.id); onBack(); }} className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1 overflow-y-auto">
        <div className="flex justify-center mb-4">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center border-2 border-dashed border-gray-300 relative group cursor-pointer overflow-hidden"
          >
            {photoUrl ? (
              <img src={photoUrl} alt="Pet" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl text-gray-400 group-hover:text-orange-500">📸</span>
            )}
            <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 rounded-full transition-opacity flex items-center justify-center">
              <span className="text-white text-xs font-bold">Change</span>
            </div>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Pet Name</label>
            <input required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Pet Type</label>
            <select className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
              <option>Dog</option>
              <option>Cat</option>
              <option>Bird</option>
              <option>Rabbit</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase">Breed</label>
          <input required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" value={formData.breed} onChange={e => setFormData({...formData, breed: e.target.value})} />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase">Colour</label>
          <input required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
          <textarea required rows={3} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
        </div>

        {pet.trackerId && (
          <div className="bg-indigo-50 p-4 rounded-2xl flex items-center space-x-3">
            <span className="text-xl">🏷️</span>
            <div>
              <p className="font-bold text-indigo-800 text-sm">Tracker Linked</p>
              <p className="text-xs text-indigo-600">{pet.trackerId}</p>
            </div>
          </div>
        )}

        <div className="pt-4">
          <button type="submit" className="w-full bg-orange-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-orange-200 active:scale-[0.98] transition-all">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditPet;
