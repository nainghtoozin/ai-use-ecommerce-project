import { Link, usePage } from '@inertiajs/react';
import { adminUrl } from '@/Utils/adminUrl';
import { useTranslation } from '@/Utils/useTranslation';
import { AlertTriangle, CalendarDays, CheckCircle2 } from 'lucide-react';

export default function SubscriptionStatusStrip() {
    const { props } = usePage();
    const { t } = useTranslation();
    const auth = props?.auth;
    const isSuperAdmin = auth?.user?.is_superadmin;
    const subscription = auth?.user?.subscription;
    const show = !isSuperAdmin && !!auth?.user?.is_owner && !!subscription;

    if (!show) return null;

    const renewalThresholdDays = Number(props.subscription_renewal_threshold_days) || 7;
    const subscriptionDays = Number(subscription?.days_until_expiry);
    const state = subscription?.status === 'expired'
        ? 'expired'
        : subscription?.expires_at === null || subscription?.expires_at === undefined
            ? 'unlimited'
            : !Number.isFinite(subscriptionDays) || subscriptionDays <= 0
                ? 'expired'
                : subscriptionDays <= renewalThresholdDays ? 'expiring' : 'healthy';

    const toneClasses = {
        healthy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        expiring: 'bg-amber-50 text-amber-700 border-amber-200',
        expired: 'bg-red-50 text-red-700 border-red-200',
        unlimited: 'bg-gray-50 text-gray-600 border-gray-200',
    };

    const detail = state === 'unlimited'
        ? (t('dashboard.subscription_no_expiry') || 'No expiry')
        : state === 'expired'
            ? (t('dashboard.subscription_expired_label') || 'Expired')
            : (t('dashboard.subscription_days_left', { days: subscriptionDays }) || `${subscriptionDays} days left`);

    const expiryLabel = subscription?.expires_at
        ? new Date(subscription.expires_at).toLocaleDateString()
        : null;

    const showAction = state === 'expiring' || state === 'expired';

    return (
        <div className="md:hidden border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="px-4 py-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                    {state === 'healthy' && <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                    {state === 'expiring' && <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />}
                    {state === 'expired' && <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />}
                    {state === 'unlimited' && <CalendarDays className="w-4 h-4 text-gray-500 flex-shrink-0" />}
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs font-medium truncate ${toneClasses[state]}`}>
                        <span className="truncate">{subscription?.plan_name || t('dashboard.subscription') || 'Subscription'}</span>
                        <span className="opacity-70">·</span>
                        <span className="truncate">{detail}</span>
                    </span>
                    {expiryLabel && state !== 'unlimited' && (
                        <span className="text-[11px] text-gray-500 dark:text-gray-400 truncate hidden xs:inline">
                            {expiryLabel}
                        </span>
                    )}
                </div>
                {showAction && (
                    <Link
                        href={adminUrl('/admin/billing')}
                        className="flex-shrink-0 px-2.5 py-1 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                    >
                        {state === 'expired' ? (t('dashboard.renew') || 'Renew') : (t('dashboard.manage') || 'Manage')}
                    </Link>
                )}
            </div>
        </div>
    );
}