import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Globe, Palette, Bell, Info, Sun, Moon, Monitor, CheckCircle, Loader2, ArrowLeft, Calendar, MailCheck, AlertCircle } from 'lucide-react';
import { useTheme } from '@/Contexts/ThemeContext';
import { useTranslation } from '@/Utils/useTranslation';

const availableLocales = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'my', name: 'Myanmar', flag: '🇲🇲' },
];

export default function PreferencesMobile({ tenant, customer, onBack }) {
    const { theme, switchTheme } = useTheme();
    const { locale } = useTranslation();
    const [languageChanging, setLanguageChanging] = useState(false);
    const [notifPrefs, setNotifPrefs] = useState(customer.notification_preferences || {
        order_updates: true,
        payment_updates: true,
        promotions: false,
        email_notifications: true,
    });
    const [savingNotif, setSavingNotif] = useState(false);

    const themeOptions = [
        { value: 'light', label: 'Light', icon: Sun, desc: 'Light mode' },
        { value: 'dark', label: 'Dark', icon: Moon, desc: 'Dark mode' },
        { value: 'system', label: 'System', icon: Monitor, desc: 'Follow OS' },
    ];

    function handleLanguageChange(localeCode) {
        setLanguageChanging(true);
        router.post(route('language.switch'), { locale: localeCode }, {
            preserveState: true,
            onFinish: () => setLanguageChanging(false),
        });
    }

    function handleNotifToggle(key, value) {
        const updated = { ...notifPrefs, [key]: value };
        setNotifPrefs(updated);
        setSavingNotif(true);
        router.patch(route('storefront.customer.profile.update', { store_slug: tenant.slug }), { notification_preferences: updated, tab: 'preferences' }, {
            preserveState: true,
            onFinish: () => setSavingNotif(false),
        });
    }

    return (
        <div className="px-4 pt-4 pb-24 space-y-4">
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="p-2 -ml-2 text-gray-600 dark:text-gray-400" aria-label="Back">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Preferences</h1>
            </div>

            {/* Language */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4">
                <div className="flex items-center gap-2 mb-3">
                    <Globe className="w-4 h-4 text-blue-600" />
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Language</h2>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    {availableLocales.map((loc) => (
                        <button key={loc.code} onClick={() => handleLanguageChange(loc.code)} disabled={languageChanging} className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl border text-sm font-medium transition-all ${locale === loc.code ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shadow-sm' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>
                            {loc.flag && <span className="text-base">{loc.flag}</span>}
                            <span>{loc.name}</span>
                            {locale === loc.code && <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                        </button>
                    ))}
                </div>
            </div>

            {/* Appearance */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4">
                <div className="flex items-center gap-2 mb-3">
                    <Palette className="w-4 h-4 text-blue-600" />
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Appearance</h2>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {themeOptions.map((opt) => {
                        const Icon = opt.icon;
                        return (
                            <button key={opt.value} onClick={() => switchTheme(opt.value)} className={`flex flex-col items-center gap-1.5 px-2 py-3 rounded-xl border text-xs font-medium transition-all ${theme === opt.value ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>
                                <Icon className="w-5 h-5" />
                                <span>{opt.label}</span>
                                <span className="text-[10px] text-gray-400 dark:text-gray-500">{opt.desc}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Notifications */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4">
                <div className="flex items-center gap-2 mb-3">
                    <Bell className="w-4 h-4 text-blue-600" />
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h2>
                </div>
                <div className="space-y-3">
                    {[
                        { key: 'order_updates', label: 'Order Updates', desc: 'Order status changes' },
                        { key: 'payment_updates', label: 'Payment Updates', desc: 'Payment verification' },
                        { key: 'promotions', label: 'Promotions', desc: 'Offers and discounts' },
                        { key: 'email_notifications', label: 'Email Notifications', desc: 'Via email' },
                    ].map((item) => (
                        <div key={item.key} className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleNotifToggle(item.key, !notifPrefs[item.key])}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifPrefs[item.key] ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-700'}`}
                            >
                                <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${notifPrefs[item.key] ? 'translate-x-6' : 'translate-x-0.5'}`} />
                            </button>
                        </div>
                    ))}
                </div>
                {savingNotif && <p className="text-xs text-gray-400 mt-3 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Saving...</p>}
            </div>

            {/* Privacy */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4">
                <div className="flex items-center gap-2 mb-3">
                    <Info className="w-4 h-4 text-blue-600" />
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Privacy</h2>
                </div>
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Last Login</span><span className="font-medium text-gray-900 dark:text-white">{customer.last_login_at ? new Date(customer.last_login_at).toLocaleString() : 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Account Created</span><span className="font-medium text-gray-900 dark:text-white">{new Date(customer.member_since).toLocaleDateString()}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Email Verified</span><span className={`font-medium ${customer.email_verified ? 'text-green-600' : 'text-yellow-600'}`}>{customer.email_verified ? 'Verified' : 'Unverified'}</span></div>
                </div>
            </div>
        </div>
    );
}