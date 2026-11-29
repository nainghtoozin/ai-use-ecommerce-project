import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { assetUrl } from '@/Utils/helpers';

export default function MobileBrands({ brands, title = 'Featured Brands', description = '' }) {
    const { tenant } = usePage().props;
    const [failedImages, setFailedImages] = useState({});

    if (!brands?.length) return null;

    const handleImageError = (id) => setFailedImages((prev) => ({ ...prev, [id]: true }));

    return (
        <section className="px-3">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{title}</h2>
                <Link
                    href={tenant ? `/store/${tenant.slug}/brands` : '/brands'}
                    className="text-xs font-medium"
                    style={{ color: 'var(--theme-color, #3B82F6)' }}
                >
                    View All &rarr;
                </Link>
            </div>
            <div className="flex gap-2 overflow-x-auto snap-x pb-2">
                {brands.slice(0, 8).map((brand) => {
                    const logoUrl = brand.logo_url || assetUrl(brand.logo);
                    const showLogo = logoUrl && !failedImages[brand.id];
                    return (
                        <Link
                            key={brand.id}
                            href={tenant ? `/store/${tenant.slug}/brands/${brand.id}` : `/brands/${brand.id}`}
                            className="snap-start shrink-0 w-20 flex flex-col items-center gap-1.5 p-2.5 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm"
                        >
                            {showLogo ? (
                                <img src={logoUrl} alt={brand.name} className="w-10 h-10 object-contain" loading="lazy" onError={() => handleImageError(brand.id)} />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 font-bold">
                                    {brand.name?.charAt(0)?.toUpperCase() || 'B'}
                                </div>
                            )}
                            <span className="text-[10px] font-medium text-gray-900 dark:text-gray-100 text-center line-clamp-1 w-full">{brand.name}</span>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}