import { Building2, Globe2, Shield, CheckCircle, Calendar, Mail, Clock, CreditCard, ExternalLink } from 'lucide-react';

export default function StoreMobile({ tenant, currentRole, auth, lastLoginAt }) {
    const storeUrl = tenant?.store_url || (tenant?.slug ? `/store/${tenant.slug}` : null);
    const subscriptionPlan = tenant?.subscription_plan;

    const items = [
        { icon: Building2, label: 'Store Name', value: tenant?.name || 'Not Configured' },
        { icon: Globe2, label: 'Store URL', value: storeUrl ? (tenant?.domain || storeUrl) : 'Not Configured', link: storeUrl },
        { icon: Shield, label: 'Role', value: currentRole || auth.user.role_label || 'Not Assigned' },
        { icon: CheckCircle, label: 'Status', value: tenant?.status || 'Unknown', color: tenant?.status === 'active' ? 'text-green-600 dark:text-green-400' : tenant?.status === 'trialing' ? 'text-blue-600 dark:text-blue-400' : tenant?.status === 'suspended' ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400' },
        { icon: Calendar, label: 'Store Created', value: tenant?.created_at ? new Date(tenant.created_at).toLocaleDateString() : 'Unknown' },
        { icon: Mail, label: 'Email Verified', value: auth.user.email_verified_at ? 'Verified' : 'Pending', color: auth.user.email_verified_at ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400' },
        { icon: Clock, label: 'Last Login', value: lastLoginAt ? new Date(lastLoginAt).toLocaleString() : 'Never Logged In' },
        { icon: CreditCard, label: 'Subscription Plan', value: subscriptionPlan?.name || 'Free Trial' },
    ];

    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Business Information</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Your store and account details</p>
                    </div>
                </div>
            </div>
            <div className="p-4 space-y-3">
                {items.map((item) => {
                    const Icon = item.icon;
                    return (
                        <div key={item.label} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                            <Icon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                                <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                                {item.link ? (
                                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 truncate">
                                        {item.value}
                                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                    </a>
                                ) : (
                                    <p className={`text-sm font-medium truncate ${item.color || 'text-gray-900 dark:text-white'}`}>{item.value}</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}