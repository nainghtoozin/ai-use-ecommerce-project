import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { MapPin, Plus, Edit2, Trash2, Check, ArrowLeft, Loader2 } from 'lucide-react';

export default function AddressesMobile({ tenant, customer, onBack }) {
    const storeSlug = tenant.slug;
    const addresses = customer.addresses || [];

    return (
        <div className="px-4 pt-4 pb-24 space-y-4">
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="p-2 -ml-2 text-gray-600 dark:text-gray-400" aria-label="Back">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">My Addresses</h1>
                <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">{addresses.length} saved</span>
            </div>

            <Link
                href={route('storefront.customer.addresses', { store_slug: storeSlug })}
                className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
                <Plus className="w-4 h-4" /> Add New Address
            </Link>

            {addresses.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
                    <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">No addresses saved yet.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {addresses.map((addr) => (
                        <div key={addr.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4">
                            <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{addr.first_name} {addr.last_name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{addr.phone}</p>
                                </div>
                                {addr.is_default && (
                                    <span className="shrink-0 px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-semibold rounded-full">Default</span>
                                )}
                            </div>
                            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">{addr.address}</p>
                            {(addr.city || addr.township || addr.postal_code) && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{[addr.city, addr.township].filter(Boolean).join(', ')}{addr.postal_code ? ` · ${addr.postal_code}` : ''}</p>
                            )}
                            <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                                <Link href={route('storefront.customer.addresses.edit', { store_slug: storeSlug, address: addr.id })} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                    <Edit2 className="w-3.5 h-3.5" /> Edit
                                </Link>
                                {!addr.is_default && (
                                    <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors">
                                        <Check className="w-3.5 h-3.5" /> Set Default
                                    </button>
                                )}
                                <button className="flex items-center justify-center gap-1.5 px-3 py-2 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-xs font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
