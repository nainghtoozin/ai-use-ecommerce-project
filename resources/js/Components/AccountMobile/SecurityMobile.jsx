import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Lock, Eye, EyeOff, Shield, Loader2, CheckCircle, AlertCircle, ArrowLeft, Trash2 } from 'lucide-react';

export default function SecurityMobile({ tenant, customer, status, onBack }) {
    const storeSlug = tenant.slug;
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const form = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('storefront.customer.profile.password', { store_slug: storeSlug }), {
            onSuccess: () => form.reset(),
        });
    }

    return (
        <div className="px-4 pt-4 pb-24 space-y-4">
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="p-2 -ml-2 text-gray-600 dark:text-gray-400" aria-label="Back">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Security</h1>
            </div>

            {status === 'password-updated' && (
                <div className="flex items-center gap-2 px-4 py-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                    <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                    <p className="text-sm text-green-700 dark:text-green-300">Password updated successfully.</p>
                </div>
            )}

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Change Password</h2>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Current Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type={showCurrent ? 'text' : 'password'}
                                value={form.data.current_password}
                                onChange={(e) => form.setData('current_password', e.target.value)}
                                className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                autoComplete="current-password"
                                required
                            />
                            <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {form.errors.current_password && <p className="text-xs text-red-600 mt-1">{form.errors.current_password}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">New Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type={showNew ? 'text' : 'password'}
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                autoComplete="new-password"
                                required
                            />
                            <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {form.errors.password && <p className="text-xs text-red-600 mt-1">{form.errors.password}</p>}
                        <p className="text-[11px] text-gray-400 mt-1">Minimum 8 characters.</p>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Confirm New Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type={showConfirm ? 'text' : 'password'}
                                value={form.data.password_confirmation}
                                onChange={(e) => form.setData('password_confirmation', e.target.value)}
                                className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                autoComplete="new-password"
                                required
                            />
                            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {form.errors.password_confirmation && <p className="text-xs text-red-600 mt-1">{form.errors.password_confirmation}</p>}
                    </div>

                    <button type="submit" disabled={form.processing} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 text-sm font-semibold transition-colors">
                        {form.processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                        {form.processing ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4">
                <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Account Security</h2>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Keep your password strong and never share it with anyone.</p>
            </div>
        </div>
    );
}