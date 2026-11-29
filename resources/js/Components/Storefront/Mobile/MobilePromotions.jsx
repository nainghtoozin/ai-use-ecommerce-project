import { useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';

function pad(n) {
    return String(n).padStart(2, '0');
}

function usePromotionCountdown(startsAt, endsAt) {
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        if (!startsAt && !endsAt) return undefined;
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, [startsAt, endsAt]);

    const startMs = startsAt ? new Date(startsAt).getTime() : null;
    const endMs = endsAt ? new Date(endsAt).getTime() : null;

    if ((startMs !== null && Number.isNaN(startMs)) || (endMs !== null && Number.isNaN(endMs))) {
        return null;
    }

    let target = null;
    let mode = null;
    if (startMs !== null && now < startMs) {
        mode = 'starts';
        target = startMs;
    } else if (endMs === null || now <= endMs) {
        mode = 'ends';
        target = endMs;
    } else {
        return null;
    }

    if (target === null) return null;

    const total = Math.max(0, Math.floor((target - now) / 1000));
    if (total <= 0) return null;

    return {
        mode,
        d: Math.floor(total / 86400),
        h: Math.floor((total % 86400) / 3600),
        m: Math.floor((total % 3600) / 60),
        s: total % 60,
    };
}

function MobilePromotionCountdown({ startsAt, endsAt }) {
    const countdown = usePromotionCountdown(startsAt, endsAt);
    if (!countdown) return null;

    const blocks = [
        [pad(countdown.d), 'Days'],
        [pad(countdown.h), 'Hrs'],
        [pad(countdown.m), 'Min'],
        [pad(countdown.s), 'Sec'],
    ];

    return (
        <div className="mt-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
                {countdown.mode === 'starts' ? 'Starts in' : 'Ends in'}
            </p>
            <div className="mt-1.5 grid grid-cols-4 gap-2">
                {blocks.map(([value, label]) => (
                    <div
                        key={label}
                        className="rounded-xl bg-gray-100 dark:bg-gray-800 px-1 py-2 text-center shadow-inner"
                    >
                        <span className="block text-xl font-extrabold tabular-nums leading-none text-gray-900 dark:text-gray-100">
                            {value}
                        </span>
                        <span className="mt-1 block text-[9px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            {label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function MobilePromotions({ promotions = [] }) {
    const { tenant, storefront } = usePage().props;
    const labels = storefront?.content?.labels || {};

    const visiblePromotions = (promotions || []).filter((promotion) => promotion?.mobile_visible !== false);

    if (!visiblePromotions.length) return null;

    const hrefFor = (promotion) => {
        const dest = promotion.destination || promotion.link || '#';
        return dest.startsWith('/') ? `/store/${tenant.slug}${dest}` : dest;
    };
    const ctaFor = (promotion) => promotion.cta_label || labels.shop_now || 'Shop Now';

    return (
        <section className="px-3">
            <div className="flex flex-col gap-4">
                {visiblePromotions.map((promotion) => {
                    const badge = promotion?.promotion?.badge || promotion?.promotion_badge || null;

                    return (
                        <article
                            key={promotion.id}
                            className="overflow-hidden rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl"
                            style={{ borderRadius: 'var(--storefront-radius-card, 1.5rem)' }}
                        >
                            <div className="relative aspect-[16/9] overflow-hidden bg-gray-100 dark:bg-gray-800">
                                {promotion.image_url ? (
                                    <img
                                        src={promotion.image_url}
                                        alt={promotion.title}
                                        className="h-full w-full object-cover"
                                        loading="lazy"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-gray-400">
                                        <span className="text-sm font-medium">Promotion</span>
                                    </div>
                                )}

                                {badge && (
                                    <span className="absolute left-3 top-3 rounded-full bg-red-500 px-3 py-1 text-[11px] font-bold text-white shadow-md">
                                        {badge}
                                    </span>
                                )}
                            </div>

                            <div className="p-4">
                                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gray-400 dark:text-gray-500">
                                    Limited Time Offer
                                </span>
                                <h3 className="mt-1.5 text-lg font-bold leading-tight text-gray-900 dark:text-gray-100">
                                    {promotion.title}
                                </h3>
                                {promotion.description && (
                                    <p className="mt-1.5 text-sm leading-relaxed text-gray-500 dark:text-gray-400 line-clamp-2">
                                        {promotion.description}
                                    </p>
                                )}

                                <MobilePromotionCountdown
                                    startsAt={promotion.starts_at}
                                    endsAt={promotion.ends_at}
                                />

                                <a
                                    href={hrefFor(promotion)}
                                    className="mt-4 flex w-full items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-md transition-transform active:scale-[0.98]"
                                    style={{
                                        backgroundColor: 'var(--theme-color, #3B82F6)',
                                        borderRadius: 'var(--storefront-radius-button, 1rem)',
                                    }}
                                >
                                    {ctaFor(promotion)}
                                </a>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}