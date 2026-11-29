import { useState, useMemo, useEffect, useRef, useCallback, Fragment } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { assetUrl } from '@/Utils/helpers';
import { adminUrl } from '@/Utils/adminUrl';
import { useTranslation } from '@/Utils/useTranslation';
import WorkspaceSwitcher from '@/Components/WorkspaceSwitcher';
import {
    LayoutDashboard, Package, Tags, Megaphone,
    BarChart3, ShoppingBag, Receipt,
    ShoppingCart, CreditCard,
    Building2, MapPin,
    Users, ShieldCheck,
    Bell, Globe, BellRing, Send, Settings,
    Store, User, LogOut, Menu, X,
    ChevronLeft, ChevronRight,
    FileText, Ruler, Layers, Zap,
    Rocket, HelpCircle,
    LayoutTemplate, Images, LayoutList,
    ChevronDown, Navigation, Archive, Clock,
    Activity, Shield, UserPlus, ArrowUp,
    Truck, Database, AlertTriangle, RotateCcw,
    MessageCircle, Mail, XCircle, Banknote,
} from 'lucide-react';

const SECTION_VIS_KEY = {
    'Overview': 'overview',
    'Catalog': 'catalog',
    'Sales': 'sales',
    'Sales & Commerce': 'sales',
    'Store': 'store',
    'DELIVERY': 'storefront',
    'Website': 'website',
    'Business': 'business',
    'Billing': 'billing',
    'Settings': 'settings',
    'Analytics': 'analytics',
    'Orders & Payments': 'sales',
    'Marketing': 'marketing',
    'Team': 'staff',
    'Content': 'content',
};

const iconMap = {
    LayoutDashboard, Package, Tags, Megaphone,
    BarChart3, ShoppingBag, Receipt,
    ShoppingCart, CreditCard,
    Building2, MapPin,
    Users, ShieldCheck,
    Bell, Globe, BellRing, Send, Settings,
    FileText, Ruler, Layers, Zap,
    Rocket, HelpCircle,
    LayoutTemplate, Images, LayoutList,
    ChevronDown, Navigation, Archive, Clock,
    Activity, Shield, UserPlus, ArrowUp,
    Truck, Database, AlertTriangle, RotateCcw,
    MessageCircle, Mail, XCircle, Banknote,
};

function Icon({ name, className = '', ...props }) {
    const LucideIcon = iconMap[name];
    if (!LucideIcon) return null;
    return <LucideIcon className={`w-[18px] h-[18px] ${className}`} {...props} />;
}

function SubmenuHeight({ open, children }) {
    const ref = useRef(null);
    const [height, setHeight] = useState(0);

    useEffect(() => {
        if (!ref.current) return;
        if (open) {
            const el = ref.current;
            setHeight(el.scrollHeight);
            const timer = setTimeout(() => setHeight('auto'), 150);
            return () => clearTimeout(timer);
        } else {
            const el = ref.current;
            setHeight(el.scrollHeight);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => setHeight(0));
            });
        }
    }, [open]);

    return (
        <div
            ref={ref}
            style={{
                height: height === 'auto' ? 'auto' : `${height}px`,
                overflow: 'hidden',
                transition: 'height 150ms ease',
            }}
            aria-hidden={!open}
        >
            {children}
        </div>
    );
}

export default function AdminSidebar() {
    const { props, url } = usePage();
    const { auth, website_info, platform_setting, tenant, featureStatus, menuVisibility } = props;
    const paymentSetupRequired = props.paymentSetupRequired === true;
    const { t } = useTranslation();
    const userPermissions = auth?.user?.permissions;
    const isSuperAdmin = auth?.user?.is_superadmin;
    const isOwner = auth?.user?.is_owner;
    const can = (perm) => isSuperAdmin || isOwner || userPermissions?.includes(perm);
    const hasFeature = (key) => featureStatus?.[key]?.enabled !== false;
    const vis = menuVisibility || {};
    const isVis = (key) => vis[key] === true;

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsedState, setCollapsedState] = useState(() => {
        try { return localStorage.getItem('adminSidebarCollapsed') === 'true'; } catch { return false; }
    });
    const [isMobileViewport, setIsMobileViewport] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 1024 : false));
    useEffect(() => {
        const onResize = () => setIsMobileViewport(window.innerWidth < 1024);
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);
    const collapsed = isMobileViewport ? false : collapsedState;
    const setCollapsed = (value) => setCollapsedState((prev) => (typeof value === 'function' ? value(prev) : value));
    const [openGroup, setOpenGroup] = useState(() => {
        try { return localStorage.getItem('adminSidebarOpenGroup') || null; } catch { return null; }
    });

    const brandLogo = isSuperAdmin ? platform_setting?.site_logo : website_info?.logo;
    const brandName = isSuperAdmin ? (platform_setting?.site_name || 'SuperAdmin') : (tenant?.name || website_info?.site_name || 'My Store');
    const logoUrl = assetUrl(brandLogo);

    const menuSections = useMemo(() => {
        if (isSuperAdmin) {
            return [
                {
                    title: 'Overview',
                    items: [
                        { label: t('navigation.dashboard'), href: '/superadmin', icon: 'LayoutDashboard' },
                        { label: 'Notifications', href: '/admin/notifications', icon: 'Bell' },
                    ]
                },
                {
                    title: 'SaaS Management',
                    items: [
                        { label: 'Stores / Tenants', href: '/superadmin/tenants', icon: 'Building2' },
                        { label: 'Subscriptions', href: '/superadmin/subscriptions', icon: 'CreditCard' },
                        { label: 'Plans & Pricing', href: '/superadmin/plans', icon: 'FileText' },
                        { label: 'Email Communications', href: '/superadmin/email-communications', icon: 'Mail' },
                    ]
                },
                {
                    title: 'Finance',
                    items: [
                        { label: 'Billing', href: '/superadmin/billing', icon: 'Receipt' },
                        { label: 'Payment Approvals', href: '/superadmin/billing/approvals', icon: 'ShieldCheck' },
                        { label: 'Financial Console', href: '/superadmin/financial', icon: 'BarChart3' },
                        { label: 'Billing Methods', href: '/superadmin/billing-payment-methods', icon: 'CreditCard' },
                    ]
                },
                {
                    title: 'Platform Management',
                    items: [
                        { label: 'Reports & Analytics', href: '/superadmin/financial', icon: 'BarChart3' },
                    ]
                },
                {
                    title: 'System',
                    items: [
                        { label: 'Platform Settings', href: '/superadmin/platform-settings', icon: 'Settings' },
                        { label: 'Support Center', href: '/superadmin/support-center', icon: 'MessageCircle' },
                        { label: 'FAQ Management', href: '/superadmin/faqs', icon: 'HelpCircle' },
                        { label: 'Store Categories', href: '/superadmin/store-categories', icon: 'Tags' },
                        { label: 'Demo Configuration', href: '/superadmin/demo-configuration', icon: 'Database' },
                        { label: 'Operations / Webhooks', href: '/superadmin/operations', icon: 'Zap' },
                        { label: 'Activity Logs', href: '/admin/activity-logs', icon: 'Activity' },
                        { label: 'Audit Logs', href: '/admin/audit-logs', icon: 'Shield' },
                    ]
                },
            ];
        }

        return [
            {
                title: t('navigation.overview'),
                items: [
                    ...(can('dashboard.view') && isVis('overview') ? [{ label: t('navigation.dashboard'), href: '/admin/dashboard', icon: 'LayoutDashboard' }] : []),
                ]
            },
            {
                title: 'Catalog',
                items: [
                    ...(can('products.view') && isVis('catalog.products') ? [{ label: t('navigation.products'), href: '/admin/products', icon: 'Package' }] : []),
                    ...(can('categories.view') && isVis('catalog.categories') ? [{ label: t('navigation.categories'), href: '/admin/categories', icon: 'Tags' }] : []),
                    ...(can('brands.view') && isVis('catalog.brands') ? [{ label: t('navigation.brands'), href: '/admin/brands', icon: 'Layers' }] : []),
                    ...(can('units.view') && isVis('catalog.units') ? [{ label: t('navigation.units'), href: '/admin/units', icon: 'Ruler' }] : []),
                    ...(can('inventory.view') && hasFeature('inventory_management') && isVis('inventory.dashboard') ? [{ label: t('navigation.inventory'), href: '/admin/inventory/dashboard', icon: 'Archive' }] : []),
                ]
            },
            {
                title: 'Sales & Commerce',
                items: [
                    ...(can('orders.view') && isVis('sales.orders') ? [{ label: t('navigation.orders'), href: '/admin/orders', icon: 'ShoppingCart' }] : []),
                    ...(can('cancellations.view') ? [{ label: 'Cancellations', href: '/admin/cancellations', icon: 'XCircle' }] : []),
                    ...(can('returns.view') ? [{ label: 'Returns', href: '/admin/returns', icon: 'RotateCcw' }] : []),
                    ...(can('refunds.view') ? [{ label: 'Refunds', href: '/admin/refunds', icon: 'Banknote' }] : []),
                    ...(can('customers.view') && isVis('sales.customers') ? [{ label: t('navigation.customers'), href: '/admin/customers', icon: 'Users' }] : []),
                    ...(can('payments.view') && isVis('sales.payment_methods') ? [{ label: t('navigation.payment_methods'), href: '/admin/payment-methods', icon: 'CreditCard' }] : []),
                    ...(can('coupons.view') && hasFeature('coupons') && isVis('marketing.coupons') ? [{ label: t('navigation.coupons'), href: '/admin/coupons', icon: 'Tags' }] : []),
                    ...(can('promotions.view') && hasFeature('promotions') && isVis('marketing.promotions') ? [{ label: t('navigation.promotions'), href: '/admin/promotions', icon: 'Megaphone' }] : []),
                    ...(hasFeature('flash_sales') && isVis('marketing.flash_sales') ? [{ label: t('navigation.flash_sales'), href: '/admin/flash-sales', icon: 'Zap' }] : []),
                ]
            },
            {
                title: 'Store',
                items: [
                    ...(can('settings.website') && isVis('storefront.overview') ? [{ label: 'Storefront', href: '/admin/storefront', icon: 'LayoutTemplate' }] : []),
                    ...(can('settings.website') && isVis('storefront.homepage') ? [{ label: 'Homepage', href: '/admin/storefront/homepage', icon: 'LayoutList' }] : []),
                    ...(can('settings.website') && isVis('storefront.checkout') ? [{ label: 'Checkout', href: '/admin/storefront/checkout', icon: 'ShoppingCart' }] : []),
                    ...(can('settings.website') && isVis('storefront.product_display') ? [{ label: 'Product Display', href: '/admin/storefront/product-display', icon: 'Tags' }] : []),
                    ...(can('settings.website') && isVis('storefront.navigation') ? [{ label: 'Header & Navigation', href: '/admin/storefront/navigation', icon: 'Navigation' }] : []),
                    ...(can('settings.website') && isVis('storefront.promotions') ? [{ label: 'Promotions', href: '/admin/storefront/promotions', icon: 'Megaphone' }] : []),
                    ...(can('settings.website') && isVis('storefront.media') ? [{ label: 'Media', href: '/admin/storefront/media', icon: 'Images' }] : []),
                    ...(can('products.view') && isVis('content.faq') ? [{ label: 'FAQ', href: '/admin/faqs', icon: 'HelpCircle' }] : []),
                ]
            },
            {
                title: 'DELIVERY',
                items: [
                    ...(can('delivery-services.view') && isVis('storefront.checkout') ? [{ label: 'Delivery Services', href: '/admin/delivery-services', icon: 'Truck' }] : []),
                    ...((can('cities.view') && isVis('locations.cities')) || (can('townships.view') && isVis('locations.townships')) ? [{
                        label: 'Delivery Locations', icon: 'MapPin',
                        children: [
                            ...(can('cities.view') && isVis('locations.cities') ? [{ label: t('navigation.cities'), href: '/admin/cities', icon: 'Building2' }] : []),
                            ...(can('townships.view') && isVis('locations.townships') ? [{ label: t('navigation.townships'), href: '/admin/townships', icon: 'MapPin' }] : []),
                        ],
                    }] : []),
                    ...(can('packaging-options.view') && isVis('storefront.checkout') ? [{ label: 'Packaging', href: '/admin/packaging-options', icon: 'Package' }] : []),
                    ...(can('cod-rules.view') && isVis('storefront.checkout') ? [{ label: 'COD Rules', href: '/admin/cod-rules', icon: 'Receipt' }] : []),
                ]
            },
            {
                title: 'Business',
                items: [
                    ...(can('users.view') && isVis('staff.team') ? [{ label: 'Team', href: '/admin/team', icon: 'Users' }] : []),
                    ...(can('users.view') && isVis('staff.members') ? [{ label: t('navigation.members'), href: '/admin/users', icon: 'UserPlus' }] : []),
                    ...(can('roles.view') && isVis('staff.roles') ? [{ label: t('navigation.roles'), href: '/admin/roles', icon: 'ShieldCheck' }] : []),
                ]
            },
            ...(can('billing.view') ? [{
                title: 'Billing',
                items: [
                    ...(isVis('billing.overview') ? [{ label: 'Overview', href: '/admin/billing', icon: 'CreditCard' }] : []),
                    ...(isVis('billing.invoices') ? [{ label: 'Invoices', href: '/admin/billing/invoices', icon: 'Receipt' }] : []),
                    ...(isVis('billing.history') ? [{ label: 'Payment History', href: '/admin/billing/payment-history', icon: 'Clock' }] : []),
                    ...(isVis('billing.overview') ? [{ label: 'Export My Data', href: '/admin/data-export', icon: 'Database' }] : []),
                    ...(isVis('billing.overview') ? [{ label: 'Merchant Backup', href: '/admin/backups', icon: 'Archive' }] : []),
                    ...(isOwner ? [{ label: 'Store Data Reset', href: '/admin/store-reset', icon: 'AlertTriangle' }] : []),
                ]
            }] : []),
            ...(can('reports.sales') && hasFeature('reports') ? [{
                title: 'Analytics',
                items: [
                    ...(isVis('analytics.sales') ? [{ label: 'Sales', href: '/admin/reports/sales', icon: 'BarChart3' }] : []),
                    ...(isVis('analytics.products') ? [{ label: t('navigation.products'), href: '/admin/reports/product-sales', icon: 'ShoppingBag' }] : []),
                    ...(isVis('analytics.payments') ? [{ label: 'Payments', href: '/admin/reports/payments', icon: 'Receipt' }] : []),
                ]
            }] : []),
            {
                title: t('navigation.settings'),
                items: [
                    ...(can('settings.view') && isVis('settings.general') ? [{ label: t('navigation.general'), href: '/admin/settings', icon: 'Settings' }] : []),
                    ...(can('cancellations.settings') ? [{ label: 'Cancellation Policy', href: '/admin/settings/cancellation-policy', icon: 'XCircle' }] : []),
                    ...(can('returns.settings') ? [{ label: 'Return Policy', href: '/admin/settings/return-policy', icon: 'RotateCcw' }] : []),
                    { label: 'Security Settings', href: '/security', icon: 'Shield' },
                    ...(can('settings.notifications') && isVis('settings.notifications') ? [{ label: t('navigation.notifications'), href: '/admin/settings/notifications', icon: 'BellRing' }] : []),
                    ...(can('settings.telegram') && isVis('settings.telegram') ? [{ label: t('navigation.telegram'), href: '/admin/settings/telegram-integration', icon: 'Send' }] : []),
                    ...(isOwner && isVis('settings.setup_guide') ? [{ label: 'Setup Guide', href: '/admin/settings/onboarding', icon: 'Rocket' }] : []),
                    ...(can('settings.view') ? [{ label: 'Demo Configuration', href: '/admin/settings/demo-configuration', icon: 'Database' }] : []),
                    ...(isOwner && isVis('settings.menu_visibility') ? [{ label: 'Menu Visibility', href: '/admin/settings/menu-visibility', icon: 'Layers' }] : []),
                    ...(can('activity.view') && isVis('staff.activity') ? [{ label: 'Activity Log', href: '/admin/activity-logs', icon: 'Activity' }] : []),
                    ...(can('audit.view') && isVis('staff.audit') ? [{ label: 'Audit Log', href: '/admin/audit-logs', icon: 'ShieldCheck' }] : []),
                    ...(isOwner ? [{ label: 'Store Data Reset', href: '/admin/store-reset', icon: 'AlertTriangle' }] : []),
                ]
            }
        ];
    }, [userPermissions, isSuperAdmin, t, menuVisibility]);

    function matchPath(href) {
        if (href === '/') return url === '/' ? 1 : 0;
        // The bare SuperAdmin dashboard path must not match every /superadmin/* route.
        if (href === '/superadmin') {
            return (url === '/superadmin' || url === '/superadmin/') ? href.length : 0;
        }
        const candidates = [href, adminUrl(href)];
        for (const candidate of candidates) {
            const hrefPath = candidate.replace(/\/+$/, '');
            const urlPath = url.replace(/\/+$/, '');
            if (urlPath === hrefPath) return hrefPath.length;
            if (urlPath.startsWith(hrefPath + '/')) return hrefPath.length;
        }
        return 0;
    }

    function findActiveItem(items) {
        let best = null;
        let bestLen = 0;
        for (const item of flatItems(items)) {
            if (!item.href) continue;
            const len = matchPath(item.href);
            if (len > bestLen) {
                bestLen = len;
                best = item;
            }
        }
        return best;
    }

    function isActive(href) {
        return matchPath(href) > 0;
    }

    function flatItems(items) {
        return (items || []).flatMap(item => item.children ? [{ ...item, isParent: true }, ...item.children] : [item]);
    }

    function sectionHasActiveItem(section) {
        return flatItems(section.items).some(item => item.href && isActive(item.href));
    }

    const storeSlug = tenant?.slug;
    const navStoreSlug = storeSlug || auth?.user?.tenant_slug || null;
    const logout = () => router.post('/logout', {
        context: isSuperAdmin ? 'superadmin' : 'admin',
        store_slug: storeSlug,
    });

    const visibleSections = useMemo(() => menuSections.filter((section) => {
        return section.items.length > 0;
    }), [menuSections]);

    const merchant = !isSuperAdmin;

    useEffect(() => {
        if (isMobileViewport) return;
        try { localStorage.setItem('adminSidebarCollapsed', String(collapsedState)); } catch {}
    }, [collapsedState, isMobileViewport]);

    useEffect(() => {
        try {
            if (openGroup) localStorage.setItem('adminSidebarOpenGroup', openGroup);
            else localStorage.removeItem('adminSidebarOpenGroup');
        } catch {}
    }, [openGroup]);

    useEffect(() => {
        if (collapsed) return;
        const activeSection = visibleSections.find(s => sectionHasActiveItem(s));
        if (activeSection) {
            setOpenGroup(activeSection.title);
        }
    }, [url, collapsed, visibleSections]);

    useEffect(() => {
        if (collapsed) {
            setOpenGroup(null);
        }
    }, [collapsed]);

    const handleToggleGroup = useCallback((title) => {
        setOpenGroup(prev => prev === title ? null : title);
    }, []);

    const [openSub, setOpenSub] = useState({});

    useEffect(() => {
        setOpenSub((prev) => {
            const next = { ...prev };
            let changed = false;
            for (const section of visibleSections) {
                for (const item of (section.items || [])) {
                    if (!item.children) continue;
                    const key = `${section.title}::${item.label}`;
                    const hasActive = (item.children || []).some(child => child.href && matchPath(child.href) > 0);
                    if (hasActive && !next[key]) {
                        next[key] = true;
                        changed = true;
                    }
                }
            }
            return changed ? next : prev;
        });
    }, [url, visibleSections]);

    const handleToggleSub = useCallback((key) => {
        setOpenSub(prev => ({ ...prev, [key]: !prev[key] }));
    }, []);

    useEffect(() => {
        const handler = (e) => {
            if (e.detail === 'open') setSidebarOpen(true);
            else if (e.detail === 'close') setSidebarOpen(false);
            else setSidebarOpen(prev => !prev);
        };
        window.addEventListener('admin-sidebar-toggle', handler);
        return () => window.removeEventListener('admin-sidebar-toggle', handler);
    }, []);

    useEffect(() => {
        if (!isMobileViewport) return;
        if (sidebarOpen) {
            const prev = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            const onKey = (e) => { if (e.key === 'Escape') setSidebarOpen(false); };
            window.addEventListener('keydown', onKey);
            return () => {
                document.body.style.overflow = prev;
                window.removeEventListener('keydown', onKey);
            };
        }
        document.body.style.overflow = '';
    }, [sidebarOpen, isMobileViewport]);

    return (
        <>
            <style>{`
                .sidebar-scrollbar::-webkit-scrollbar {
                    width: 3px;
                }
                .sidebar-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .sidebar-scrollbar::-webkit-scrollbar-thumb {
                    background: ${merchant ? 'rgba(100, 116, 139, 0.18)' : 'rgba(255, 255, 255, 0.1)'};
                    border-radius: 9999px;
                }
                .sidebar-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: ${merchant ? 'rgba(71, 85, 105, 0.3)' : 'rgba(255, 255, 255, 0.18)'};
                }
            `}</style>

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div className="lg:hidden fixed inset-0 bg-black/40 z-[90] backdrop-blur-[2px] transition-opacity" onClick={() => setSidebarOpen(false)} />
            )}

            <aside
                className={`fixed lg:sticky top-0 left-0 z-[100] h-screen flex flex-col transition-all duration-300 ease-in-out ${merchant ? 'bg-[#F8FAFC] text-slate-800 border-r border-slate-200' : 'bg-slate-900 text-white'} ${isMobileViewport ? 'w-[85vw] max-w-[320px]' : (collapsed ? 'w-[72px]' : 'w-[260px]')} ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
            >
                {/* Header */}
                <div className={`h-14 flex items-center ${collapsed ? 'justify-center px-2' : 'px-4'} flex-shrink-0 ${merchant ? 'border-b border-slate-200' : 'border-b border-white/[0.06]'} hidden lg:flex`}>
                    {collapsed ? (
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--theme-color, #3B82F6)' }}>
                            <Store className="w-4 h-4 text-white" />
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 min-w-0">
                            {logoUrl ? (
                                <img src={logoUrl} alt={brandName} className="h-7 w-auto flex-shrink-0" />
                            ) : (
                                <div className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--theme-color, #3B82F6)' }}>
                                    <Store className="w-4 h-4 text-white" />
                                </div>
                            )}
                            <span className={`font-semibold truncate ${merchant ? 'text-[15px] text-slate-900' : 'text-sm'}`}>{brandName}</span>
                        </div>
                    )}
                </div>

                {/* Collapse toggle */}
                <div className="hidden lg:block absolute -right-3 top-20 z-50">
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm border transition-colors ${merchant ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-500' : 'bg-slate-700 hover:bg-slate-600 border-slate-600/50'}`}
                        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
                    </button>
                </div>

                {/* Mobile drawer header */}
                <div className={`lg:hidden h-14 flex items-center justify-between px-4 flex-shrink-0 ${merchant ? 'border-b border-slate-200' : 'border-b border-white/[0.06]'}`}>
                    <div className="flex items-center gap-3 min-w-0">
                        {logoUrl ? (
                            <img src={logoUrl} alt={brandName} className="h-7 w-auto flex-shrink-0" />
                        ) : (
                            <div className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--theme-color, #3B82F6)' }}>
                                <Store className="w-4 h-4 text-white" />
                            </div>
                        )}
                        <span className={`font-semibold truncate ${merchant ? 'text-[15px] text-slate-900' : 'text-sm text-white'}`}>{brandName}</span>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className={`w-9 h-9 flex items-center justify-center rounded-lg ${merchant ? 'text-slate-500 hover:bg-slate-100' : 'text-gray-400 hover:bg-white/[0.08]'}`}
                        aria-label="Close menu"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-2.5 py-2 overflow-y-auto overflow-x-hidden sidebar-scrollbar">
                    {visibleSections.map((section, sectionIdx) => {
                        const sectionHasActive = sectionHasActiveItem(section);
                        const activeItem = findActiveItem(section.items);
                        const isGroupOpen = collapsed || openGroup === section.title;

                        return (
                            <div key={section.title} className={sectionIdx > 0 ? 'mt-3' : ''}>
                                {/* Group header button (accordion trigger) */}
                                {!collapsed && (
                                    <button
                                        type="button"
                                        onClick={() => handleToggleGroup(section.title)}
                                        aria-expanded={isGroupOpen}
                                        className={`w-full flex items-center gap-1.5 px-3 py-1.5 uppercase select-none text-[12px] font-semibold tracking-wider rounded-md transition-colors ${
                                            merchant
                                                ? sectionHasActive ? 'text-slate-800' : 'text-slate-500 hover:text-slate-700'
                                                : sectionHasActive ? 'text-white/90' : 'text-gray-500 hover:text-gray-400'
                                        }`}
                                    >
                                        <ChevronDown
                                            className={`w-3.5 h-3.5 flex-shrink-0 transition-transform duration-150 ${
                                                isGroupOpen ? 'rotate-0' : '-rotate-90'
                                            }`}
                                        />
                                        <span className="truncate">{section.title}</span>
                                    </button>
                                )}

                                {/* Items */}
                                <SubmenuHeight open={isGroupOpen}>
                                    <div className="space-y-0.5">
                                        {section.items.map((item) => {
                                            const accentColor = 'var(--theme-color, #3B82F6)';

                                            const renderNavLink = (linkItem, indented = false) => {
                                                const linkActive = activeItem?.href === linkItem.href;
                                                return (
                                                    <Link
                                                        key={linkItem.href}
                                                        href={adminUrl(linkItem.href, navStoreSlug)}
                                                        onClick={() => setSidebarOpen(false)}
                                                        style={linkActive && merchant ? { backgroundColor: `color-mix(in srgb, ${accentColor} 10%, transparent)` } : undefined}
                                                        className={`flex items-center gap-2.5 ${collapsed ? 'justify-center px-2' : indented ? 'px-3 pl-9' : 'px-3 pl-4'} h-[38px] rounded-lg text-[14px] transition-colors duration-150 group relative ${
                                                            linkActive
                                                                ? merchant ? 'font-semibold' : 'text-white bg-white/[0.08] font-semibold'
                                                                : merchant ? 'font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100/60' : 'font-medium text-gray-300 hover:text-gray-100 hover:bg-white/[0.05]'
                                                        }`}
                                                        title={collapsed ? linkItem.label : undefined}
                                                    >
                                                        {/* Active accent indicator */}
                                                        {linkActive && (
                                                            <span
                                                                className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full"
                                                                style={{ backgroundColor: accentColor }}
                                                            />
                                                        )}
                                                        <Icon
                                                            name={linkItem.icon}
                                                            strokeWidth={linkActive ? 2.2 : 1.8}
                                                            className={`flex-shrink-0 ${
                                                                linkActive
                                                                    ? ''
                                                                    : merchant ? 'text-slate-500 group-hover:text-slate-700' : 'text-gray-400 group-hover:text-gray-300'
                                                            }`}
                                                            {...(linkActive ? { style: { color: accentColor } } : {})}
                                                        />
                                                        {!collapsed && (
                                                            <span className="truncate" style={linkActive && merchant ? { color: accentColor } : undefined}>{linkItem.label}</span>
                                                        )}
                                                        {!collapsed && paymentSetupRequired && linkItem.href === '/admin/payment-methods' && (
                                                            <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" title="Payment method setup required" />
                                                        )}
                                                    </Link>
                                                );
                                            };

                                            if (item.children) {
                                                const subKey = `${section.title}::${item.label}`;
                                                const hasActiveChild = (item.children || []).some(child => child.href && isActive(child.href));
                                                const subOpen = collapsed || !!openSub[subKey];

                                                if (collapsed) {
                                                    return (
                                                        <Fragment key={subKey}>
                                                            {item.children.map(child => renderNavLink(child))}
                                                        </Fragment>
                                                    );
                                                }

                                                return (
                                                    <div key={subKey}>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleSub(subKey)}
                                                            aria-expanded={subOpen}
                                                            className={`w-full flex items-center gap-2.5 px-3 pl-4 h-[38px] rounded-lg text-[14px] transition-colors duration-150 group ${
                                                                hasActiveChild
                                                                    ? merchant ? 'font-semibold text-slate-800' : 'font-semibold text-white/90'
                                                                    : merchant ? 'font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100/60' : 'font-medium text-gray-300 hover:text-gray-100 hover:bg-white/[0.05]'
                                                            }`}
                                                        >
                                                            <Icon
                                                                name={item.icon}
                                                                strokeWidth={hasActiveChild ? 2.2 : 1.8}
                                                                className={`flex-shrink-0 ${
                                                                    hasActiveChild
                                                                        ? ''
                                                                        : merchant ? 'text-slate-500 group-hover:text-slate-700' : 'text-gray-400 group-hover:text-gray-300'
                                                                }`}
                                                                {...(hasActiveChild ? { style: { color: accentColor } } : {})}
                                                            />
                                                            <span className="truncate flex-1 text-left" style={hasActiveChild && merchant ? { color: accentColor } : undefined}>{item.label}</span>
                                                            <ChevronDown
                                                                className={`w-3.5 h-3.5 flex-shrink-0 transition-transform duration-150 ${
                                                                    subOpen ? 'rotate-0' : '-rotate-90'
                                                                }`}
                                                            />
                                                        </button>
                                                        {subOpen && (
                                                            <div className="space-y-0.5">
                                                                {item.children.map(child => renderNavLink(child, true))}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            }

                                            return renderNavLink(item);
                                        })}
                                    </div>
                                </SubmenuHeight>
                            </div>
                        );
                    })}
                </nav>

                {/* Workspace switcher */}
                 <WorkspaceSwitcher collapsed={collapsed} light={merchant} />

                {/* User section */}
                <div className={`p-2.5 border-t flex-shrink-0 ${merchant ? 'border-slate-200 bg-white' : 'border-white/[0.06]'}`}>
                    <div className={`flex items-center ${collapsed ? 'justify-center' : ''}`}>
                        <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg, var(--theme-color, #3B82F6), color-mix(in srgb, var(--theme-color, #3B82F6) 80%, black))' }}
                        >
                            {auth?.user?.name?.charAt(0).toUpperCase()}
                        </div>
                        {!collapsed && (
                            <div className="ml-2.5 flex-1 min-w-0">
                                 <p className={`font-semibold truncate ${merchant ? 'text-[14px] text-slate-900' : 'text-sm'}`}>{auth?.user?.name}</p>
                                 <p className={`truncate ${merchant ? 'text-[12px] text-slate-500' : 'text-xs text-gray-400 dark:text-gray-500'}`}>{auth?.user?.email}</p>
                            </div>
                        )}
                    </div>

                    {!collapsed && (
                        <div className="mt-2 flex gap-1.5">
                            <Link
                                href={adminUrl('/profile', storeSlug)}
                                 className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-colors ${merchant ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900' : 'bg-white/[0.08] hover:bg-white/[0.12] text-slate-300 hover:text-white'}`}
                            >
                                <User className="w-3.5 h-3.5" />{t('general.profile')}
                            </Link>
                             <button
                                onClick={logout}
                                 className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-colors ${merchant ? 'bg-red-50 hover:bg-red-100 text-red-600' : 'bg-red-500/10 hover:bg-red-500/20 text-red-400'}`}
                            >
                                <LogOut className="w-3.5 h-3.5" />{t('general.logout')}
                            </button>
                        </div>
                    )}

                    {collapsed && (
                        <button
                            onClick={logout}
                            className="mt-2 w-full flex items-center justify-center px-2 py-2 text-xs font-medium bg-red-500/10 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors"
                            title={t('general.logout')}
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </aside>
        </>
    );
}


