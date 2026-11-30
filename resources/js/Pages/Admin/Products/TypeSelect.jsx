import { useState, useEffect } from 'react';
import { router, Head, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { adminUrl } from '@/Utils/adminUrl';
import ProductTypeSelector from '@/Components/ProductType/ProductTypeSelector';
import ProductTypeSelectorMobile from '@/Components/ProductType/ProductTypeSelectorMobile';

export default function ProductTypeSelect({
    availableTypes = ['single'],
    allTypes = ['single', 'variable', 'combo'],
    featureStatus = {},
    allPlans = [],
}) {
    const { auth } = usePage().props;
    const [isMobileViewport, setIsMobileViewport] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));
    useEffect(() => {
        const onResize = () => setIsMobileViewport(window.innerWidth < 768);
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    if (!auth?.user?.permissions?.includes('products.create')) {
        return <AdminLayout><div className="text-center py-16"><p className="text-red-600 font-semibold">Unauthorized</p></div></AdminLayout>;
    }
    const handleTypeSelect = (type) => {
        router.get(adminUrl(`/admin/products/create?type=${type}`));
    };

    const handleBack = () => {
        router.visit(adminUrl('/admin/products'));
    };

    return (
        <AdminLayout
            header={
                <div>
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Add New Product</h2>
                </div>
            }
        >
            <Head title="Choose Product Type" />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {isMobileViewport ? (
                    <ProductTypeSelectorMobile
                        onSelect={handleTypeSelect}
                        onBack={handleBack}
                        availableTypes={availableTypes}
                        allTypes={allTypes}
                        featureStatus={featureStatus}
                        allPlans={allPlans}
                    />
                ) : (
                    <ProductTypeSelector
                        onSelect={handleTypeSelect}
                        onBack={handleBack}
                        availableTypes={availableTypes}
                        allTypes={allTypes}
                        featureStatus={featureStatus}
                        allPlans={allPlans}
                    />
                )}
            </div>
        </AdminLayout>
    );
}


