import { useState, useRef } from 'react';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { User, Mail, Phone, Camera, Save, Loader2, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { formatCurrency, getCurrencyConfig } from '@/Utils/currency';

export default function ProfileMobile({ tenant, customer, mustVerifyEmail, status, onBack }) {
    const storeSlug = tenant.slug;
    const fileInputRef = useRef(null);
    const [avatarPreview, setAvatarPreview] = useState(null);

    const form = useForm({
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        profile_image: null,
    });

    function submit(e) {
        e.preventDefault();
        form.patch(route('storefront.customer.profile.update', { store_slug: storeSlug }), {
            forceFormData: true,
            onSuccess: () => { form.reset('profile_image'); setAvatarPreview(null); },
        });
    }

    return (
        <div className="px-4 pt-4 pb-24 space-y-4">
            <div className="flex items-center gap-3 mb-2">
                <button onClick={onBack} className="p-2 -ml-2 text-gray-600 dark:text-gray-400" aria-label="Back">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Personal Profile</h1>
            </div>

            {status === 'profile-updated' && (
                <div className="flex items-center gap-2 px-4 py-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                    <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                    <p className="text-sm text-green-700 dark:text-green-300">Profile updated successfully.</p>
                </div>
            )}

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4">
                <div className="flex items-center gap-4 mb-5">
                    <div className="relative">
                        {avatarPreview ? (
                            <img src={avatarPreview} alt="Preview" className="w-16 h-16 rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-700" />
                        ) : customer.profile_image_url ? (
                            <img src={customer.profile_image_url} alt="Avatar" className="w-16 h-16 rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-700" />
                        ) : (
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold ring-2 ring-gray-200 dark:ring-gray-700">
                                {customer.name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute -bottom-1 -right-1 w-7 h-7 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full flex items-center justify-center shadow-sm">
                            <Camera className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                        </button>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={(e) => { const f = e.target.files[0]; if (f) { form.setData('profile_image', f); setAvatarPreview(URL.createObjectURL(f)); } }} className="hidden" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">Profile Photo</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">JPEG, PNG, GIF, or WebP. Max 2MB.</p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500" required />
                        </div>
                        {form.errors.name && <p className="text-xs text-red-600 mt-1">{form.errors.name}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} className="w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500" required />
                        </div>
                        {form.errors.email && <p className="text-xs text-red-600 mt-1">{form.errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Phone Number</label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="tel" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} className="w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="+95 9xxx xxx xxxx" />
                        </div>
                        {form.errors.phone && <p className="text-xs text-red-600 mt-1">{form.errors.phone}</p>}
                    </div>

                    {mustVerifyEmail && (
                        <div className="flex items-start gap-2 px-3 py-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
                            <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-yellow-700 dark:text-yellow-300">Your email is unverified.</p>
                        </div>
                    )}

                    <button type="submit" disabled={form.processing} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 text-sm font-semibold transition-colors">
                        {form.processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {form.processing ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </div>
    );
}
