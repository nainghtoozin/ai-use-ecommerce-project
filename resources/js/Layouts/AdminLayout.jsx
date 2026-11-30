import FlashMessages from '@/Components/FlashMessages';
import AdminSidebar from '@/Components/AdminSidebar';
import AdminHeader from '@/Components/AdminHeader';
import AdminFooter from '@/Components/AdminFooter';
import SubscriptionNotice from '@/Components/Billing/SubscriptionNotice';
import SubscriptionStatusStrip from '@/Components/Billing/SubscriptionStatusStrip';

export default function AdminLayout({ children, header = null }) {
    return (
        <>
            <FlashMessages />
            <style>{`
                :root {
                    --admin-theme: var(--theme-color, #3B82F6);
                    --admin-theme-rgb: var(--theme-color-rgb, 59, 130, 246);
                }
                @media (min-width: 1024px) {
                    main .max-w-2xl { max-width: 56rem; }
                    main .max-w-3xl { max-width: 64rem; }
                    main .max-w-4xl { max-width: 72rem; }
                    main .max-w-5xl { max-width: 80rem; }
                }
            `}</style>
            <div className="min-h-screen flex bg-[#F1F5F9] dark:bg-gray-800">
                <AdminSidebar />
                <div className="flex-1 flex flex-col min-w-0">
                    <AdminHeader />
                    <SubscriptionStatusStrip />
                    <SubscriptionNotice />
                    {header && (
                        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 lg:py-4">
                                {header}
                            </div>
                        </div>
                    )}
                    <main className="flex-1 min-w-0">
                        {children}
                    </main>
                    <div className="hidden md:block">
                        <AdminFooter />
                    </div>
                </div>
            </div>
        </>
    );
}

