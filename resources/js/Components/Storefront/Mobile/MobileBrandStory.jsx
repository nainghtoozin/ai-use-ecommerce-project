import { useState } from 'react';
import { usePage } from '@inertiajs/react';

export default function MobileBrandStory({ data, variant = null }) {
    const { tenant, storefront } = usePage().props;
    const [imageError, setImageError] = useState(false);

    if (!data?.description) return null;

    const showImage = data.image_url && !imageError;

    return (
        <section className="px-3">
            <div
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden"
                style={{ borderRadius: 'var(--storefront-radius-card, 0.75rem)' }}
            >
                {showImage && (
                    <img
                        src={data.image_url}
                        alt={data.title || 'About our store'}
                        className="w-full h-36 object-cover"
                        onError={() => setImageError(true)}
                    />
                )}
                <div className="p-4">
                    <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{data.title || 'About Our Store'}</h2>
                    <p className="mt-2 text-xs leading-5 text-gray-600 dark:text-gray-300 line-clamp-6">{data.description}</p>
                    {data.button_link && (
                        <a
                            href={data.button_link.startsWith('/') ? `/store/${tenant.slug}${data.button_link}` : data.button_link}
                            className="inline-block mt-3 text-xs font-semibold"
                            style={{ color: 'var(--theme-color, #3B82F6)' }}
                        >
                            {data.button_text || 'Learn More'} &rarr;
                        </a>
                    )}
                </div>
            </div>
        </section>
    );
}