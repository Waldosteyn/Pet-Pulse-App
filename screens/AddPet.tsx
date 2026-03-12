import React, { useState, useRef } from 'react';
import { Pet } from '../types';

interface AddPetProps {
  onBack: () => void;
  onAdd: (pet: Pet) => void;
}

interface FormErrors {
  name?: string;
  breed?: string;
  color?: string;
  description?: string;
}

const AddPet: React.FC<AddPetProps> = ({ onBack, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Dog',
    breed: '',
    color: '',
    description: ''
  });
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [errors, setErrors] = useState<FormErrors>({});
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

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Pet name is required';
    if (!formData.breed.trim()) newErrors.breed = 'Breed is required';
    if (!formData.color.trim()) newErrors.color = 'Color is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const newPet: Pet = {
      ...formData,
      id: Date.now().toString(),
      isLost: false,
      photoUrl,
    };
    onAdd(newPet);
    onBack();
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      <header className="p-4 border-b flex items-center">
        <button onClick={onBack} className="p-2 text-gray-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-xl font-bold ml-2">Add New Pet</h2>
      </header>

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
              <span className="text-white text-xs font-bold">{photoUrl ? 'Change' : 'Upload'}</span>
            </div>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Pet Name</label>
            <input
              className={`w-full p-3 bg-gray-50 border rounded-xl ${errors.name ? 'border-red-400' : 'border-gray-200'}`}
              placeholder="e.g. Angus"
              value={formData.name}
              onChange={e => { setFormData({...formData, name: e.target.value}); setErrors({...errors, name: undefined}); }}
            />
            {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Pet Type</label>
            <select className="w-full p-3 bg-gray-50 border rounded-xl border-gray-200" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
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
          <input
            className={`w-full p-3 bg-gray-50 border rounded-xl ${errors.breed ? 'border-red-400' : 'border-gray-200'}`}
            placeholder="e.g. Border-Collie"
            value={formData.breed}
            onChange={e => { setFormData({...formData, breed: e.target.value}); setErrors({...errors, breed: undefined}); }}
          />
          {errors.breed && <p className="text-red-500 text-xs">{errors.breed}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase">Colour</label>
          <input
            className={`w-full p-3 bg-gray-50 border rounded-xl ${errors.color ? 'border-red-400' : 'border-gray-200'}`}
            placeholder="e.g. black and white"
            value={formData.color}
            onChange={e => { setFormData({...formData, color: e.target.value}); setErrors({...errors, color: undefined}); }}
          />
          {errors.color && <p className="text-red-500 text-xs">{errors.color}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase">Other Descriptions</label>
          <textarea
            rows={3}
            className={`w-full p-3 bg-gray-50 border rounded-xl ${errors.description ? 'border-red-400' : 'border-gray-200'}`}
            placeholder="e.g. splash of white above right eye"
            value={formData.description}
            onChange={e => { setFormData({...formData, description: e.target.value}); setErrors({...errors, description: undefined}); }}
          />
          {errors.description && <p className="text-red-500 text-xs">{errors.description}</p>}
        </div>

        <div className="pt-6">
          <button type="submit" className="w-full bg-teal-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-teal-200 active:scale-95 transition-all">
            Register Pet
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddPet;
