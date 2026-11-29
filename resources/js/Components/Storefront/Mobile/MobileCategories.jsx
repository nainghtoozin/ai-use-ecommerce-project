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
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{title}</h2>
                <Link
                    href={tenant ? `/store/${tenant.slug}/products` : '/?categories=all'}
                    className="text-xs font-medium"
                    style={{ color: 'var(--theme-color, #3B82F6)' }}
                >
                    View All &rarr;
                </Link>
            </div>
            <div className="grid grid-cols-3 gap-2">
                {categories.slice(0, 6).map((category) => {
                    const imageUrl = category.image_url || assetUrl(category.image);
                    const showImage = imageUrl && !failedImages[category.id];
                    return (
                        <Link
                            key={category.id}
                            href={tenant ? `/store/${tenant.slug}/products?category=${category.id}` : `/?category=${category.id}`}
                            className="flex flex-col items-center gap-1.5 p-2.5 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm"
                        >
                            <div className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                                {showImage ? (
                                    <img src={imageUrl} alt={category.name} className="w-8 h-8 object-contain" loading="lazy" onError={() => handleImageError(category.id)} />
                                ) : (
                                    <span className="text-gray-400 text-sm">#</span>
                                )}
                            </div>
                            <span className="text-[11px] font-medium text-gray-900 dark:text-gray-100 text-center line-clamp-1">{category.name}</span>
                            {category.products_count > 0 && <span className="text-[10px] text-gray-400">{category.products_count}</span>}
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}