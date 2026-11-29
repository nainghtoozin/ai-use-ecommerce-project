import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { adminUrl } from '@/Utils/adminUrl';
import { formatCurrency, getCurrencyConfig } from '@/Utils/currency';
import { useEffect, useState } from 'react';
import { usePermission } from '@/Hooks/usePermission';
import { useTranslation } from '@/Utils/useTranslation';
import OnboardingChecklist from '@/Components/OnboardingChecklist';

const paymentMethodStyles = {
    kpay:      { icon: 'bi-phone',       bg: 'bg-blue-100', text: 'text-blue-600' },
    wavepay:   { icon: 'bi-phone',       bg: 'bg-cyan-100', text: 'text-cyan-600' },
    'cb pay':  { icon: 'bi-bank',        bg: 'bg-indigo-100', text: 'text-indigo-600' },
    'cb':      { icon: 'bi-bank',        bg: 'bg-indigo-100', text: 'text-indigo-600' },
    visa:      { icon: 'bi-credit-card', bg: 'bg-blue-100', text: 'text-blue-700' },
    mastercard:{ icon: 'bi-credit-card', bg: 'bg-orange-100', text: 'text-orange-600' },
    'cash on delivery': { icon: 'bi-cash-stack', bg: 'bg-green-100', text: 'text-green-600' },
    cod:       { icon: 'bi-cash-stack',  bg: 'bg-green-100', text: 'text-green-600' },
};

function getMethodStyle(name) {
    if (!name) return { icon: 'bi-wallet', bg: 'bg-gray-100', text: 'text-gray-500' };
    const key = name.toLowerCase().replace(/\s+/g, '');
    for (const [k, v] of Object.entries(paymentMethodStyles)) {
        if (key.includes(k.replace(/\s+/g, '')) || name.toLowerCase().includes(k)) {
            return v;
        }
    }
    return { icon: 'bi-wallet', bg: 'bg-gray-100', text: 'text-gray-500' };
}

export default function AdminDashboard({
    totalProducts,
    filteredOrdersCount,
    totalReceivedPayments,
    filteredPendingOrders,
    filteredCustomers,
    lowStockCount,
    orders,
    lowStock,
    outOfStock,
    paymentMethodSummary,
    selectedPeriod,
    startDate,
    endDate,
    onboarding,
}) {
    const cc = getCurrencyConfig(usePage().props.platform_setting, usePage().props.website_info);
    const tenantStatus = usePage().props.tenant?.status;
    const subscriptionStatus = usePage().props.auth?.user?.subscription?.status;
    const storeStatusLabel = tenantStatus === 'active' && (subscriptionStatus === 'active' || subscriptionStatus === 'trialing')
        ? 'Store Active'
        : tenantStatus === 'pending'
            ? 'Pending Activation'
            : tenantStatus === 'suspended'
                ? 'Store Suspended'
                : subscriptionStatus === 'expired'
                    ? 'Subscription Expired'
                    : 'Store Status';
    const paymentSetupRequired = usePage().props.paymentSetupRequired === true;
    const emailVerified = !!usePage().props.auth?.user?.email_verified_at;
    const hasPassword = !!usePage().props.auth?.user?.has_password;
    const [resending, setResending] = useState(false);
    const resendVerification = () => {
        if (resending) return;
        setResending(true);
        router.post('/email/verification-notification', {}, {
            onFinish: () => setResending(false),
        });
    };
    const { t } = useTranslation();
    const [showCustomDate, setShowCustomDate] = useState(selectedPeriod === 'custom');
    const [customStartDate, setCustomStartDate] = useState(startDate || '');
    const [customEndDate, setCustomEndDate] = useState(endDate || '');
    const [customDateError, setCustomDateError] = useState('');

    const formatMoney = (amount) => formatCurrency(amount);

    const timeAgo = (date) => {
        const now = new Date();
        const past = new Date(date);
        const diffMs = now - past;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return t('general.just_now') || 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return past.toLocaleDateString();
    };

    const periods = [
        { value: 'today', label: t('dashboard.today') },
        { value: 'last_7_days', label: t('dashboard.last_7_days') },
        { value: 'last_30_days', label: t('dashboard.last_30_days') },
        { value: 'this_month', label: t('dashboard.this_month') },
        { value: 'last_month', label: t('dashboard.last_month') },
        { value: 'this_year', label: t('dashboard.this_year') },
        { value: 'custom', label: t('dashboard.custom') },
    ];

    const handlePeriodChange = (period) => {
        if (period === 'custom') {
            setShowCustomDate(true);
            return;
        }
        setShowCustomDate(false);
        router.get(adminUrl('/admin/dashboard'), { period }, { preserveState: true, replace: true });
    };

    const handleCustomDateSubmit = () => {
        if (!customStartDate || !customEndDate) {
            setCustomDateError(t('dashboard.invalid_date_range'));
            return;
        }
        if (customStartDate > customEndDate) {
            setCustomDateError(t('dashboard.end_date_after_start'));
            return;
        }
        setCustomDateError('');
        router.get(adminUrl('/admin/dashboard'), {
            period: 'custom',
            start_date: customStartDate,
            end_date: customEndDate,
        }, { preserveState: true, replace: true });
    };

    const statusColors = {
        pending: 'bg-amber-100 text-amber-700',
        confirmed: 'bg-blue-100 text-blue-700',
        shipped: 'bg-violet-100 text-violet-700',
        delivered: 'bg-emerald-100 text-emerald-700',
        completed: 'bg-emerald-100 text-emerald-700',
        cancelled: 'bg-red-100 text-red-700',
        rejected: 'bg-gray-100 text-gray-700',
    };

    const statCards = [
        {
            label: t('dashboard.total_orders'),
            value: filteredOrdersCount || 0,
            icon: 'bi-bag-check',
            color: 'blue',
            subtitle: t('dashboard.total_orders_in_period'),
        },
        {
            label: t('dashboard.pending_orders'),
            value: filteredPendingOrders || 0,
            icon: 'bi-hourglass-split',
            color: 'amber',
            subtitle: t('dashboard.awaiting_confirmation'),
        },
        {
            label: t('dashboard.total_payments'),
            value: formatMoney(totalReceivedPayments),
            icon: 'bi-cash-stack',
            color: 'emerald',
            subtitle: t('dashboard.verified_confirmed_payments'),
            nowrap: true,
        },
        {
            label: t('dashboard.total_products'),
            value: totalProducts || 0,
            icon: 'bi-box-seam',
            color: 'slate',
            subtitle: t('dashboard.in_catalog'),
        },
        {
            label: t('dashboard.low_stock'),
            value: lowStockCount || 0,
            icon: 'bi-exclamation-triangle',
            color: 'red',
            subtitle: t('dashboard.low_stock_in_stock'),
        },
        {
            label: t('dashboard.customers'),
            value: filteredCustomers || 0,
            icon: 'bi-people',
            color: 'violet',
            subtitle: t('dashboard.who_placed_orders'),
        },
    ];

    const colorMap = {
        blue: { bg: 'bg-blue-50', icon: 'text-blue-600', ring: 'ring-blue-100' },
        amber: { bg: 'bg-amber-50', icon: 'text-amber-600', ring: 'ring-amber-100' },
        emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', ring: 'ring-emerald-100' },
        slate: { bg: 'bg-slate-100', icon: 'text-slate-600', ring: 'ring-slate-200' },
        red: { bg: 'bg-red-50', icon: 'text-red-600', ring: 'ring-red-100' },
        violet: { bg: 'bg-violet-50', icon: 'text-violet-600', ring: 'ring-violet-100' },
    };

    const { auth } = usePage().props;
    const { can } = usePermission();

    const widgetPermissions = {
        Orders: 'orders.view',
        Pending: 'orders.view',
        'Total Received Payments': 'payments.view',
        Products: 'products.view',
        'Low Stock': 'products.view',
        Customers: 'customers.view',
    };

    const visibleStatCards = statCards.filter(s => can(widgetPermissions[s.label]));
    const canViewOrders = can('orders.view');
    const canViewPayments = can('payments.view');
    const canViewProducts = can('products.view');
    const hasAnyWidgets = visibleStatCards.length > 0 || canViewOrders || canViewPayments || canViewProducts;

    return (
        <AdminLayout>
            <Head title={t('navigation.dashboard')} />

            <div className="p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6">
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {storeStatusLabel}
                </div>
                {!emailVerified && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 sm:p-5 dark:border-blue-900/40 dark:bg-blue-900/20">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
                                    <i className="bi bi-envelope text-xl"></i>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Verify Your Email Address</p>
                                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">Your email address has not been verified yet. Please check your inbox and click the verification link to confirm your email address.</p>
                                </div>
                            </div>
                            <button
                                onClick={resendVerification}
                                disabled={resending}
                                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                {resending ? 'Sending...' : 'Resend Verification Email'}
                            </button>
                        </div>
                    </div>
                )}
                {paymentSetupRequired && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5 dark:border-amber-900/40 dark:bg-amber-900/20">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400">
                                    <i className="bi bi-credit-card text-xl"></i>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                        Payment Method Setup Required
                                    </p>
                                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                                        Customers cannot place orders until at least one payment method is configured and activated.
                                    </p>
                                </div>
                            </div>
                            <Link
                                href={adminUrl('/admin/payment-methods')}
                                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-amber-600 text-white text-sm font-semibold rounded-lg hover:bg-amber-700 transition-colors flex-shrink-0"
                            >
                                Set Up Payment Method
                            </Link>
                        </div>
                    </div>
                )}

                {onboarding && <OnboardingChecklist onboarding={onboarding} />}

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">{t('navigation.dashboard')}</h1>
                        <p className="text-sm lg:text-base text-gray-500 dark:text-gray-400 mt-1">
                            {periods.find(p => p.value === selectedPeriod)?.label || t('dashboard.custom')} {t('general.overview') || 'overview'}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <i className="bi bi-calendar3"></i>
                        <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                </div>

                {/* Period Filter */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-3 sm:p-4">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        {periods.map((period) => (
                            <button
                                key={period.value}
                                onClick={() => handlePeriodChange(period.value)}
                                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                    selectedPeriod === period.value
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {period.label}
                            </button>
                        ))}
                    </div>

                    {showCustomDate && (
                        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                            <div className="flex flex-col sm:flex-row sm:items-end gap-2 sm:gap-3">
                                <label className="flex-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                                    {t('dashboard.from_date')}
                                    <input type="date" value={customStartDate} max={customEndDate || undefined}
                                        onChange={(e) => { setCustomStartDate(e.target.value); setCustomDateError(''); }}
                                        className="mt-1 w-full px-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                                </label>
                                <label className="flex-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                                    {t('dashboard.to_date')}
                                    <input type="date" value={customEndDate} min={customStartDate || undefined}
                                        onChange={(e) => { setCustomEndDate(e.target.value); setCustomDateError(''); }}
                                        className="mt-1 w-full px-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                                </label>
                                <button onClick={handleCustomDateSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap">
                                    {t('dashboard.apply_date_range')}
                                </button>
                            </div>
                            {customDateError && <p className="mt-2 text-xs font-medium text-red-600">{customDateError}</p>}
                        </div>
                    )}

                    {selectedPeriod !== 'today' && selectedPeriod !== 'custom' && (
                        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                {t('dashboard.showing_data_for') || 'Showing data for'}: <span className="font-medium text-gray-900 dark:text-gray-100">
                                    {periods.find(p => p.value === selectedPeriod)?.label}
                                </span>
                            </span>
                        </div>
                    )}

                    {selectedPeriod === 'custom' && startDate && endDate && (
                        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                {t('dashboard.showing_data_for') || 'Showing data for'}: <span className="font-medium text-gray-900 dark:text-gray-100">
                                    {new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}
                                </span>
                            </span>
                        </div>
                    )}
                </div>

                {/* Empty State */}
                {!hasAnyWidgets && (
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-12 text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 mb-4">
                            <i className="bi bi-grid-3x3-gap-fill text-2xl text-gray-300"></i>
                        </div>
                        <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-1">{t('dashboard.no_dashboard_widgets')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('dashboard.no_dashboard_widgets_message')}</p>
                    </div>
                )}

                {/* Stats Cards */}
                {visibleStatCards.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-3 sm:gap-4">
                        {visibleStatCards.map((stat, idx) => {
                            const colors = colorMap[stat.color];
                            return (
                                <div
                                    key={idx}
                                    className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 lg:p-5 hover:shadow-md transition-shadow duration-200"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2.5 rounded-xl shrink-0 ${colors.bg}`}>
                                            <i className={`bi ${stat.icon} text-lg ${colors.icon}`}></i>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className={`font-bold text-gray-900 dark:text-gray-100 tabular-nums leading-tight ${stat.nowrap ? 'whitespace-nowrap text-xl lg:text-2xl' : 'text-xl lg:text-2xl break-words'}`}>{stat.value}</p>
                                            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">{stat.label}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Payment Methods Breakdown */}
                {canViewPayments && paymentMethodSummary?.length > 0 && (
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
                            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{t('dashboard.payment_methods_breakdown')}</h2>
                        </div>
                        <div className="p-5">
                            {(() => {
                                const maxTotal = Math.max(...paymentMethodSummary.map(p => Number(p.total)));
                                return (
                                    <div className="space-y-4">
                                        {paymentMethodSummary.map((pm, i) => {
                                            const style = getMethodStyle(pm.name);
                                            const total = Number(pm.total);
                                            const pct = maxTotal > 0 ? (total / maxTotal) * 100 : 0;
                                            return (
                                                <div key={i} className="flex items-center gap-3 lg:gap-4">
                                                    <div className={`p-2 rounded-lg shrink-0 ${style.bg}`}>
                                                        <i className={`bi ${style.icon} ${style.text}`}></i>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                                                 {pm.name}
                                                             </span>
                                                             <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 tabular-nums shrink-0">
                                                                 {formatCurrency(total, cc)}
                                                             </span>
                                                         </div>
                                                         <div className="mt-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                                                             <div
                                                                 className="h-2 rounded-full transition-all duration-500"
                                                                style={{
                                                                    width: `${Math.max(pct, 4)}%`,
                                                                    backgroundColor: i === 0 ? '#2563eb' : i === 1 ? '#0891b2' : i === 2 ? '#059669' : '#6b7280',
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                )}

                {/* Mobile recent orders cards */}
                {canViewOrders && (
                    <div className="md:hidden bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.recent_orders')}</h2>
                            <Link href={adminUrl('/admin/orders')} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                {t('dashboard.view_all')}
                            </Link>
                        </div>
                        {!orders?.length ? (
                            <div className="text-center py-8">
                                <i className="bi bi-bag text-3xl text-gray-300"></i>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{t('dashboard.no_orders_yet')}</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100 dark:divide-gray-800">
                                {orders.slice(0, 8).map((order) => (
                                    <div
                                        key={order.id}
                                        className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50"
                                        onClick={() => router.visit(adminUrl(`/admin/orders/${order.id}`))}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{order.invoice_number || `#${order.id}`}</span>
                                            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatMoney(order.total_amount)}</span>
                                        </div>
                                        <div className="mt-1 text-xs text-gray-600 dark:text-gray-400 truncate">
                                            {order.user?.name || order.customer_name || (order.first_name ? `${order.first_name} ${order.last_name}` : 'N/A')}
                                        </div>
                                        <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${order.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-700' : order.payment_status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {order.payment_status || 'pending'}
                                            </span>
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[order.order_status] || 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                                                {order.order_status}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">{timeAgo(order.created_at)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Recent Orders + Stock Alerts */}
                {canViewOrders && canViewProducts ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6">
                        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.recent_orders')}</h2>
                                <Link href={adminUrl('/admin/orders')} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                    {t('dashboard.view_all')} <i className="bi bi-arrow-right ml-1"></i>
                                </Link>
                            </div>

                            {!orders?.length ? (
                                <div className="text-center py-12">
                                    <i className="bi bi-bag text-4xl text-gray-300"></i>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{t('dashboard.no_orders_yet')}</p>
                                </div>
                            ) : (
                                <div className="hidden md:block overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                <th className="px-5 py-3 font-medium">{t('orders.order')}</th>
                                                <th className="px-5 py-3 font-medium">{t('orders.customer')}</th>
                                                <th className="px-5 py-3 font-medium">{t('orders.amount')}</th>
                                                <th className="px-5 py-3 font-medium">{t('dashboard.payment_status')}</th>
                                                <th className="px-5 py-3 font-medium">{t('orders.status')}</th>
                                                <th className="px-5 py-3 font-medium">{t('dashboard.time')}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {orders.slice(0, 8).map((order) => (
                                                <tr
                                                    key={order.id}
                                                    className="hover:bg-gray-50 dark:bg-gray-950 transition-colors cursor-pointer"
                                                    onClick={() => router.visit(adminUrl(`/admin/orders/${order.id}`))}
                                                >
                                                    <td className="px-5 py-4">
                                                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{order.invoice_number || `#${order.id}`}</span>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                                            {order.user?.name || order.customer_name || (order.first_name ? `${order.first_name} ${order.last_name}` : 'N/A')}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatMoney(order.total_amount)}</span>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${order.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-700' : order.payment_status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                                            {order.payment_status || 'pending'}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[order.order_status] || 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                                                            {order.order_status}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <span className="text-sm text-gray-500 dark:text-gray-400">{timeAgo(order.created_at)}</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        <div className="space-y-6">
                            {outOfStock?.data?.length > 0 && (
                                <div className="bg-white dark:bg-gray-900 rounded-xl border border-red-200">
                                    <div className="flex items-center gap-3 p-4 border-b border-red-100">
                                        <div className="p-2 bg-red-100 rounded-lg">
                                            <i className="bi bi-exclamation-triangle text-red-600"></i>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-red-900">{t('dashboard.out_of_stock')}</h3>
                                            <p className="text-xs text-red-600 mt-0.5">{outOfStock.data.length} {t('navigation.products').toLowerCase()}</p>
                                        </div>
                                    </div>
                                    <div className="p-4 space-y-3">
                                        {outOfStock.data.slice(0, 4).map((product) => (
                                            <div key={product.id} className="flex items-center gap-3">
                                                {product.photo1_url ? (
                                                    <img src={product.photo1_url} alt={product.name} className="w-8 h-8 object-cover rounded-lg" />
                                                ) : (
                                                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-500 text-xs">
                                                        <i className="bi bi-box"></i>
                                                    </div>
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{product.name}</p>
                                                    <p className="text-xs text-red-600">{t('inventory.out_of_stock')}</p>
                                                </div>
                                                <Link
                                                    href={adminUrl(`/admin/products/${product.id}/edit`)}
                                                    className="text-xs text-red-600 hover:text-red-700 font-medium"
                                                >
                                                    {t('dashboard.restock')}
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {lowStock?.data?.length > 0 && (
                                <div className="bg-white dark:bg-gray-900 rounded-xl border border-amber-200">
                                    <div className="flex items-center gap-3 p-4 border-b border-amber-100">
                                        <div className="p-2 bg-amber-100 rounded-lg">
                                            <i className="bi bi-exclamation-circle text-amber-600"></i>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-amber-900">{t('dashboard.low_stock')}</h3>
                                            <p className="text-xs text-amber-600 mt-0.5">{lowStock.data.length} {t('navigation.products').toLowerCase()}</p>
                                        </div>
                                    </div>
                                    <div className="p-4 space-y-3">
                                        {lowStock.data.slice(0, 4).map((product) => (
                                            <div key={product.id} className="flex items-center gap-3">
                                                {product.photo1_url ? (
                                                    <img src={product.photo1_url} alt={product.name} className="w-8 h-8 object-cover rounded-lg" />
                                                ) : (
                                                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-500 text-xs">
                                                        <i className="bi bi-box"></i>
                                                    </div>
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{product.name}</p>
                                                    <p className="text-xs text-amber-600">Only {product.stock} left</p>
                                                </div>
                                                <Link
                                                    href={adminUrl(`/admin/products/${product.id}/edit`)}
                                                    className="text-xs text-amber-600 hover:text-amber-700 font-medium"
                                                >
                                                    {t('dashboard.update')}
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {(!outOfStock?.data?.length && !lowStock?.data?.length) && (
                                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 text-center">
                                    <i className="bi bi-check-circle text-3xl text-emerald-400"></i>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{t('dashboard.all_products_in_stock')}</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : canViewOrders ? (
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.recent_orders')}</h2>
                            <Link href={adminUrl('/admin/orders')} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                {t('dashboard.view_all')} <i className="bi bi-arrow-right ml-1"></i>
                            </Link>
                        </div>

                        {!orders?.length ? (
                            <div className="text-center py-12">
                                <i className="bi bi-bag text-4xl text-gray-300"></i>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{t('dashboard.no_orders_yet')}</p>
                            </div>
                        ) : (
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            <th className="px-5 py-3 font-medium">{t('orders.order')}</th>
                                            <th className="px-5 py-3 font-medium">{t('orders.customer')}</th>
                                            <th className="px-5 py-3 font-medium">{t('orders.amount')}</th>
                                            <th className="px-5 py-3 font-medium">{t('dashboard.payment_status')}</th>
                                            <th className="px-5 py-3 font-medium">{t('orders.status')}</th>
                                            <th className="px-5 py-3 font-medium">{t('dashboard.time')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {orders.slice(0, 8).map((order) => (
                                            <tr
                                                key={order.id}
                                                className="hover:bg-gray-50 dark:bg-gray-950 transition-colors cursor-pointer"
                                                onClick={() => router.visit(adminUrl(`/admin/orders/${order.id}`))}
                                            >
                                                <td className="px-5 py-4">
                                                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{order.invoice_number || `#${order.id}`}</span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="text-sm text-gray-600 dark:text-gray-400">
                                                        {order.user?.name || order.customer_name || (order.first_name ? `${order.first_name} ${order.last_name}` : 'N/A')}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatMoney(order.total_amount)}</span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${order.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-700' : order.payment_status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                                        {order.payment_status || 'pending'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[order.order_status] || 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                                                        {order.order_status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="text-sm text-gray-500 dark:text-gray-400">{timeAgo(order.created_at)}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                ) : null}
                {/* Quick actions (mobile) */}
                <div className="md:hidden bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                    <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Quick Actions</h2>
                    <div className="grid grid-cols-3 gap-3">
                        {can('products.create') && (
                            <Link href={adminUrl('/admin/products/create')} className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium">
                                <i className="bi bi-plus-circle text-lg"></i>
                                Add Product
                            </Link>
                        )}
                        {can('orders.view') && (
                            <Link href={adminUrl('/admin/orders')} className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium">
                                <i className="bi bi-bag text-lg"></i>
                                View Orders
                            </Link>
                        )}
                        {can('inventory.view') && (
                            <Link href={adminUrl('/admin/inventory/dashboard')} className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-amber-50 text-amber-700 text-xs font-medium">
                                <i className="bi bi-archive text-lg"></i>
                                Inventory
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}


