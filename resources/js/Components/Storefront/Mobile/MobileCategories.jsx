import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { assetUrl } from '@/Utils/helpers';

export default function MobileCategories({ categories, title = 'Categories', description = '' }) {
    const { tenant } = usePage().props;
    const [failedImages, setFailedImages] = useState({});

    if (!categories?.length) return null;

    const handleImageError = (id) => setFailedImages((prev) => ({ ...prev, [id]: true }));

    return (
        <section className="px-3">
            <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{title}</h2>
                <Link
                    href={tenant ? `/store/${tenant.slug}/products` : '/?categories=all'}
                    className="text-xs font-medium"
                    style={{ color: 'var(--theme-color, #3B82F6)' }}
                >
                    View All &rarr;
                </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {categories.slice(0, 12).map((category) => {
                    const imageUrl = category.image_url || assetUrl(category.image);
                    const showImage = imageUrl && !failedImages[category.id];

                    return (
                        <Link
                            key={category.id}
                            href={tenant ? `/store/${tenant.slug}/products?category=${category.id}` : `/?category=${category.id}`}
                            className="w-[156px] shrink-0 snap-start overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-transform active:scale-[0.98] dark:border-gray-800 dark:bg-gray-900"
                        >
                            <div className="relative aspect-[4/3] overflow-hidden bg-gray-50 dark:bg-gray-800">
                                {showImage ? (
                                    <img
                                        src={imageUrl}
                                        alt={category.name}
                                        className="h-full w-full object-contain p-2"
                                        loading="lazy"
                                        onError={() => handleImageError(category.id)}
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800">
                                        <span className="text-2xl font-bold text-gray-400 dark:text-gray-500">
                                            {category.name?.charAt(0)?.toUpperCase() || 'C'}
                                        </span>
                                    </div>
                                )}
                            </div>
                            <div className="p-3">
                                <h3 className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {category.name}
                                </h3>
                                {category.products_count > 0 && (
                                    <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">
                                        {category.products_count} items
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