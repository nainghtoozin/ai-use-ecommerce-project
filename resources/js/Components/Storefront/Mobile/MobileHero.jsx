import { useState, useEffect, useCallback, useRef } from 'react';
import { sanitizeStorefrontHtml } from '@/Utils/sanitizeStorefrontHtml';
import { ArrowRight } from 'lucide-react';

export default function MobileHero({ store, websiteInfo, storefront }) {
    const identity = storefront?.identity || {};
    const section = storefront?.homepage?.sections?.find((item) => item.type === 'hero');
    const configuration = section?.configuration || {};
    const storeName = identity.site_title || identity.name || store?.name || websiteInfo?.site_name || 'My Store';
    const heroTitle = configuration.title || storeName;
    const hasConfiguredSubtitle = Object.prototype.hasOwnProperty.call(configuration, 'subtitle');
    const storeDescription = hasConfiguredSubtitle
        ? (configuration.subtitle || '')
        : (identity.tagline || websiteInfo?.site_tagline || identity.description || '');
    const hasConfiguredImages = Object.prototype.hasOwnProperty.call(configuration, 'images');
    const heroImages = hasConfiguredImages ? (configuration.images || []) : (storefront?.media?.hero || websiteInfo?.hero_images_urls || []);
    const [failedImages, setFailedImages] = useState([]);
    const availableImages = heroImages.filter((url) => !failedImages.includes(url));
    const imageCount = availableImages.length;
    const hasImages = imageCount > 0;

    const buttonLink = configuration.button_link || '';
    const buttonHref = buttonLink.startsWith('http://') || buttonLink.startsWith('https://')
        ? buttonLink
        : buttonLink ? `/store/${store.slug}${buttonLink}` : '';
    const hasButton = configuration.button_text && buttonHref;

    const requestedVariant = section?.variant && !['default'].includes(section.variant)
        ? section.variant
        : (storefront?.design?.variants?.hero || 'split');
    const variant = hasImages && !['text-only', 'minimal'].includes(requestedVariant) ? requestedVariant : 'text-only';
    const isTextOnly = !hasImages || variant === 'text-only';
    const isMinimal = variant === 'minimal';

    const [current, setCurrent] = useState(0);
    const touchStart = useRef(null);
    const touchEnd = useRef(null);
    const minSwipeDistance = 40;

    const goNext = useCallback(() => setCurrent((prev) => (prev + 1) % imageCount), [imageCount]);
    const goPrev = useCallback(() => setCurrent((prev) => (prev - 1 + imageCount) % imageCount), [imageCount]);
    const goTo = useCallback((idx) => setCurrent(idx), []);

    useEffect(() => {
        if (section?.enabled === false || imageCount < 2) return;
        const interval = setInterval(goNext, 5000);
        return () => clearInterval(interval);
    }, [imageCount, goNext, section?.enabled]);

    useEffect(() => {
        if (current >= imageCount) setCurrent(0);
    }, [imageCount, current]);

    const onTouchStart = (e) => { touchEnd.current = null; touchStart.current = e.targetTouches[0].clientX; };
    const onTouchMove = (e) => { touchEnd.current = e.targetTouches[0].clientX; };
    const onTouchEnd = () => {
        if (!touchStart.current || !touchEnd.current) return;
        const distance = touchStart.current - touchEnd.current;
        if (Math.abs(distance) >= minSwipeDistance) {
            if (distance > 0) goNext(); else goPrev();
        }
    };

    if (section && (section.enabled === false || section.enabled === 0)) return null;

    return (
        <section className="px-3 pt-3">
            <div
                className="relative overflow-hidden rounded-3xl text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, var(--storefront-color-primary, #3B82F6), var(--storefront-color-secondary, #1D4ED8))' }}
            >
                {!isTextOnly && (
                    <div
                        className="relative w-full aspect-[16/9] bg-white/5 overflow-hidden"
                        onTouchStart={onTouchStart}
                        onTouchMove={onTouchMove}
                        onTouchEnd={onTouchEnd}
                    >
                        <div className="flex h-full transition-transform duration-500 ease-in-out" style={{ transform: `translateX(-${current * 100}%)` }}>
                            {availableImages.map((url, idx) => (
                                <div key={idx} className="min-w-full h-full flex items-center justify-center">
                                    <img
                                        src={url}
                                        alt={configuration.image_alts?.[idx] || `${storeName} banner ${idx + 1}`}
                                        className="w-full h-full object-contain"
                                        loading={idx === 0 ? 'eager' : 'lazy'}
                                        onError={() => setFailedImages((prev) => prev.includes(url) ? prev : [...prev, url])}
                                    />
                                </div>
                            ))}
                        </div>
                        {imageCount > 1 && (
                            <>
                                <button onClick={(e) => { e.preventDefault(); goPrev(); }} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center" aria-label="Previous image">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                                </button>
                                <button onClick={(e) => { e.preventDefault(); goNext(); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center" aria-label="Next image">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                </button>
                                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                                    {availableImages.map((_, idx) => (
                                        <button key={idx} onClick={(e) => { e.preventDefault(); goTo(idx); }} className={`w-1.5 h-1.5 rounded-full transition-all ${idx === current ? 'bg-white w-4' : 'bg-white/60'}`} aria-label={`Banner ${idx + 1}`} />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                )}
                <div className="p-4">
                    <h1 className={`text-lg font-bold leading-tight line-clamp-2 break-words ${isMinimal ? 'text-center' : ''}`}>{heroTitle}</h1>
                    {storeDescription && (
                        <p className="mt-1.5 text-sm text-white/90 leading-relaxed line-clamp-3" dangerouslySetInnerHTML={{ __html: sanitizeStorefrontHtml(storeDescription) }} />
                    )}
                    {hasButton && (
                        <div className="mt-3">
                            <a
                                href={buttonHref}
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow transition-transform duration-200 active:scale-[0.97]"
                            >
                                {configuration.button_text}
                                <ArrowRight className="h-4 w-4" />
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}