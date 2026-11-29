import { usePage } from '@inertiajs/react';

export default function MobileCallToAction({ data, variant = null }) {
    const { tenant, storefront } = usePage().props;
    if (!data?.title) return null;
    return (
        <section className="px-3">
            <div
                className="px-4 py-6 text-white text-center overflow-hidden"
                style={{
                    borderRadius: 'var(--storefront-radius-card, 0.75rem)',
                    backgroundColor: 'var(--theme-color, #3B82F6)',
                    backgroundImage: data.image_url ? `linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.35)), url(${data.image_url})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <h2 className="text-base font-bold">{data.title}</h2>
                {data.description && <p className="mt-1.5 text-xs text-white/85">{data.description}</p>}
                {data.button_link && (
                    <a
                        href={data.button_link.startsWith('/') ? `/store/${tenant.slug}${data.button_link}` : data.button_link}
                        className="inline-block mt-4 px-5 py-2.5 bg-white text-sm font-semibold"
                        style={{ color: 'var(--theme-color, #3B82F6)', borderRadius: 'var(--storefront-radius-button, 0.5rem)' }}
                    >
                        {data.button_text || storefront?.content?.labels?.shop_now || 'Shop Now'}
                    </a>
                )}
            </div>
        </section>
    );
}