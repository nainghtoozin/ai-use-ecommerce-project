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
            <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{title}</h2>
                <Link
                    href={tenant ? `/store/${tenant.slug}/brands` : '/brands'}
                    className="text-xs font-medium"
                    style={{ color: 'var(--theme-color, #3B82F6)' }}
                >
                    View All &rarr;
                </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {brands.slice(0, 12).map((brand) => {
                    const logoUrl = brand.logo_url || assetUrl(brand.logo);
                    const showLogo = logoUrl && !failedImages[brand.id];

                    return (
                        <Link
                            key={brand.id}
                            href={tenant ? `/store/${tenant.slug}/brands/${brand.id}` : `/brands/${brand.id}`}
                            className="w-[132px] shrink-0 snap-start overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition-transform active:scale-[0.98] dark:border-gray-800 dark:bg-gray-900"
                        >
                            <div className="flex flex-col items-center gap-2 text-center">
                                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-gray-50 dark:bg-gray-800">
                                    {showLogo ? (
                                        <img
                                            src={logoUrl}
                                            alt={brand.name}
                                            className="max-h-16 max-w-16 object-contain"
                                            loading="lazy"
                                            onError={() => handleImageError(brand.id)}
                                        />
                                    ) : (
                                        <span className="text-xl font-bold text-gray-400 dark:text-gray-500">
                                            {brand.name?.charAt(0)?.toUpperCase() || 'B'}
                                        </span>
                                    )}
                                </div>
                                <h3 className="w-full truncate text-xs font-semibold text-gray-900 dark:text-gray-100">
                                    {brand.name}
                                </h3>
                                {brand.products_count > 0 && (
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500">
                                        {brand.products_count} items
                                    </p>
                                )}
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}