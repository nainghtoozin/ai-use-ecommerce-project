import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import axios from 'axios';
import { MapPin, Plus, Edit2, Trash2, Check, ArrowLeft, Loader2, Phone, User, Building2, X } from 'lucide-react';

export default function AddressesMobile({ tenant, customer, addresses, cities, onBack }) {
    const storeSlug = tenant.slug;
    const addressList = addresses || [];
    const cityList = cities || [];

    const userFirstName = customer?.first_name || customer?.name?.split(' ')[0] || '';
    const userLastName = customer?.last_name || customer?.name?.split(' ').slice(1).join(' ') || '';
    const userPhone = customer?.phone || '';

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [townships, setTownships] = useState([]);
    const [loadingTownships, setLoadingTownships] = useState(false);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        label: 'Home',
        first_name: '',
        last_name: '',
        phone: '',
        address_line: '',
        city_id: '',
        township_id: '',
        postal_code: '',
        is_default: false,
        notes: '',
        redirect_to: 'account',
    });

    function fetchTownships(cityId) {
        if (!cityId) { setTownships([]); return Promise.resolve([]); }
        setLoadingTownships(true);
        return axios.get(`/api/townships/${cityId}`).then((res) => {
            const d = res.data?.townships || [];
            setTownships(d);
            return d;
        }).catch(() => { setTownships([]); return []; })
          .finally(() => { setLoadingTownships(false); });
    }

    function openCreate() {
        reset();
        setTownships([]);
        setEditingId(null);
        setData({ label: 'Home', first_name: userFirstName, last_name: userLastName, phone: userPhone, address_line: '', city_id: '', township_id: '', postal_code: '', is_default: false, notes: '', redirect_to: 'account' });
        setShowForm(true);
    }

    function openEdit(address) {
        setData({ label: address.label, first_name: address.first_name, last_name: address.last_name, phone: address.phone, address_line: address.address_line, city_id: address.city_id?.toString() || '', township_id: address.township_id?.toString() || '', postal_code: address.postal_code || '', is_default: address.is_default, notes: address.notes || '', redirect_to: 'account' });
        if (address.city_id) {
            fetchTownships(address.city_id).then((list) => {
                if (address.township_id) {
                    const t = list.find(tw => tw.id == address.township_id);
                    if (t?.postal_code) setData('postal_code', t.postal_code);
                }
            });
        }
        setEditingId(address.id);
        setShowForm(true);
    }

    function closeForm() { setShowForm(false); setEditingId(null); setTownships([]); reset(); }

    function handleCityChange(cityId) {
        setData('city_id', cityId);
        setData('township_id', '');
        setData('postal_code', '');
        fetchTownships(cityId);
    }

    function handleTownshipChange(townshipId) {
        setData('township_id', townshipId);
        if (townshipId) {
            const t = townships.find(tw => String(tw.id) === String(townshipId));
            setData('postal_code', t?.postal_code || '');
        } else {
            setData('postal_code', '');
        }
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (editingId) {
            put(route('storefront.customer.addresses.update', { store_slug: storeSlug, address: editingId }), {
                preserveState: true,
                onSuccess: closeForm,
            });
        } else {
            post(route('storefront.customer.addresses.store', { store_slug: storeSlug }), {
                preserveState: true,
                onSuccess: closeForm,
            });
        }
    }

    function handleDelete(addressId) {
        if (confirm('Delete this address?')) {
            router.delete(route('storefront.customer.addresses.destroy', { store_slug: storeSlug, address: addressId }), {
                data: { redirect_to: 'account' },
                preserveState: true,
            });
        }
    }

    function handleSetDefault(addressId) {
        router.post(route('storefront.customer.addresses.default', { store_slug: storeSlug, address: addressId }), { redirect_to: 'account' }, {
            preserveState: true,
        });
    }

    return (
        <div className="px-4 pt-4 pb-24 space-y-4">
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="p-2 -ml-2 text-gray-600 dark:text-gray-400" aria-label="Back">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">My Addresses</h1>
                <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">{addressList.length} saved</span>
            </div>

            {!showForm && (
                <button onClick={openCreate} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                    <Plus className="w-4 h-4" /> Add New Address
                </button>
            )}

            {showForm && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-semibold text-gray-900 dark:text-white">{editingId ? 'Edit Address' : 'Add New Address'}</h2>
                        <button onClick={closeForm} className="p-1.5 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Label</label>
                            <select value={data.label} onChange={(e) => setData('label', e.target.value)} className="w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                                <option value="Home">Home</option>
                                <option value="Office">Office</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">First Name</label>
                                <input type="text" value={data.first_name} onChange={(e) => setData('first_name', e.target.value)} className="w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" required />
                                {errors.first_name && <p className="text-xs text-red-600 mt-1">{errors.first_name}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Last Name</label>
                                <input type="text" value={data.last_name} onChange={(e) => setData('last_name', e.target.value)} className="w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" required />
                                {errors.last_name && <p className="text-xs text-red-600 mt-1">{errors.last_name}</p>}
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Phone</label>
                            <input type="text" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className="w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" required />
                            {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">City</label>
                            <select value={data.city_id} onChange={(e) => handleCityChange(e.target.value)} className="w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" required>
                                <option value="">Select city</option>
                                {cityList.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
                            </select>
                            {errors.city_id && <p className="text-xs text-red-600 mt-1">{errors.city_id}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Township</label>
                            <select value={data.township_id} onChange={(e) => handleTownshipChange(e.target.value)} disabled={!data.city_id} className="w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 dark:bg-gray-950 disabled:text-gray-400 disabled:cursor-not-allowed" required>
                                <option value="">{loadingTownships ? 'Loading...' : (data.city_id ? 'Select township' : 'Select a City first')}</option>
                                {townships.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                            {errors.township_id && <p className="text-xs text-red-600 mt-1">{errors.township_id}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Address</label>
                            <textarea value={data.address_line} onChange={(e) => setData('address_line', e.target.value)} rows={2} className="w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 resize-none" required />
                            {errors.address_line && <p className="text-xs text-red-600 mt-1">{errors.address_line}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Postal Code</label>
                            <input type="text" value={data.postal_code} readOnly tabIndex={-1} className="w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-3 text-sm bg-gray-50 dark:bg-gray-950 text-gray-500 dark:text-gray-400 cursor-not-allowed focus:outline-none" placeholder="Auto-filled from township" />
                        </div>
                        <label className="flex items-center gap-2.5 py-1">
                            <input type="checkbox" checked={data.is_default} onChange={(e) => setData('is_default', e.target.checked)} className="rounded border-gray-300 dark:border-gray-700 text-blue-600 focus:ring-blue-500 w-4 h-4" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Set as default address</span>
                        </label>
                        <button type="submit" disabled={processing} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 text-sm font-semibold transition-colors">
                            {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                            {processing ? 'Saving...' : (editingId ? 'Update Address' : 'Save Address')}
                        </button>
                    </form>
                </div>
            )}

            {addressList.length === 0 && !showForm ? (
                <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
                    <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">No addresses saved yet.</p>
                    <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                        <Plus className="w-4 h-4" /> Add Address
                    </button>
                </div>
            ) : (
                <div className="space-y-3">
                    {addressList.map((addr) => (
                        <div key={addr.id} className={`bg-white dark:bg-gray-900 rounded-2xl border shadow-sm p-4 ${addr.is_default ? 'border-blue-300 ring-1 ring-blue-100' : 'border-gray-200 dark:border-gray-800'}`}>
                            <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400">{addr.label}</span>
                                        {addr.is_default && (
                                            <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">Default</span>
                                        )}
                                    </div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{addr.first_name} {addr.last_name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{addr.phone}</p>
                                </div>
                            </div>
                            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">{addr.address_line}</p>
                            {(addr.city?.name || addr.township?.name) && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{[addr.city?.name, addr.township?.name].filter(Boolean).join(' · ')}{addr.postal_code ? ` · ${addr.postal_code}` : ''}</p>
                            )}
                            <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                                <button onClick={() => openEdit(addr)} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                    <Edit2 className="w-3.5 h-3.5" /> Edit
                                </button>
                                {!addr.is_default && (
                                    <button onClick={() => handleSetDefault(addr.id)} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors">
                                        <Check className="w-3.5 h-3.5" /> Set Default
                                    </button>
                                )}
                                <button onClick={() => handleDelete(addr.id)} className="flex items-center justify-center gap-1.5 px-3 py-2 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-xs font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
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