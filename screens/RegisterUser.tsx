import React, { useState } from 'react';
import { UserProfile } from '../types';

interface RegisterUserProps {
  onBack: () => void;
  onSave: (user: UserProfile) => void;
  initialData: UserProfile | null;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
}

const RegisterUser: React.FC<RegisterUserProps> = ({ onBack, onSave, initialData }) => {
  const [formData, setFormData] = useState<UserProfile>(initialData || {
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^[+\d\s()-]{7,}$/.test(formData.phone)) newErrors.phone = 'Invalid phone format';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData);
      onBack();
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      <header className="p-4 border-b flex items-center">
        <button onClick={onBack} className="p-2 text-gray-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-xl font-bold ml-2">{initialData ? 'Edit Profile' : 'User Registration'}</h2>
      </header>

      <form onSubmit={handleSubmit} className="p-6 space-y-5 flex-1 overflow-y-auto">
        <div className="space-y-1">
          <label className="text-sm font-semibold text-gray-600">Full Name</label>
          <input
            className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none ${errors.name ? 'border-red-400' : 'border-gray-200'}`}
            placeholder="John Doe"
            value={formData.name}
            onChange={e => { setFormData({ ...formData, name: e.target.value }); setErrors({ ...errors, name: undefined }); }}
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-semibold text-gray-600">Email Address</label>
          <input
            type="email"
            className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none ${errors.email ? 'border-red-400' : 'border-gray-200'}`}
            placeholder="john@example.com"
            value={formData.email}
            onChange={e => { setFormData({ ...formData, email: e.target.value }); setErrors({ ...errors, email: undefined }); }}
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-semibold text-gray-600">Contact Number</label>
          <input
            type="tel"
            className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none ${errors.phone ? 'border-red-400' : 'border-gray-200'}`}
            placeholder="+1 (555) 000-0000"
            value={formData.phone}
            onChange={e => { setFormData({ ...formData, phone: e.target.value }); setErrors({ ...errors, phone: undefined }); }}
          />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-semibold text-gray-600">Home Address</label>
          <textarea
            rows={3}
            className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none ${errors.address ? 'border-red-400' : 'border-gray-200'}`}
            placeholder="Street address, City, Zip"
            value={formData.address}
            onChange={e => { setFormData({ ...formData, address: e.target.value }); setErrors({ ...errors, address: undefined }); }}
          />
          {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
        </div>

        <div className="pt-4">
          <button type="submit" className="w-full bg-orange-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-orange-200 active:scale-[0.98] transition-all">
            {initialData ? 'Update Profile' : 'Save Details'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RegisterUser;
