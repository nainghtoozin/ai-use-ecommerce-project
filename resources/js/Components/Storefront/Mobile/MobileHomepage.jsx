import { useMemo } from 'react';
import MobileHero from '@/Components/Storefront/Mobile/MobileHero';
import MobilePromotions from '@/Components/Storefront/Mobile/MobilePromotions';
import MobileCategories from '@/Components/Storefront/Mobile/MobileCategories';
import MobileBrands from '@/Components/Storefront/Mobile/MobileBrands';
import MobileFeaturedProducts from '@/Components/Storefront/Mobile/MobileFeaturedProducts';
import MobileProductShowcase from '@/Components/Storefront/Mobile/MobileProductShowcase';
import MobileStoreHighlights from '@/Components/Storefront/Mobile/MobileStoreHighlights';
import MobileBrandStory from '@/Components/Storefront/Mobile/MobileBrandStory';
import MobileCallToAction from '@/Components/Storefront/Mobile/MobileCallToAction';

const hasText = (value) => typeof value === 'string' ? value.trim().length > 0 : Boolean(value);

export default function MobileHomepage({ sections = [], tenant, storefront, websiteInfo, onAddToCart, onSelectVariant, addingId }) {
    const sortedSections = useMemo(() => sections.slice().sort((a, b) => (a.position || 0) - (b.position || 0)), [sections]);

    const mobileSections = useMemo(() => {
        return sortedSections.filter((section) => {
            if (section.enabled === false || section.enabled === 0) return false;
            if (section.mobile_visible === false) return false;
            const data = section.data || {};
            switch (section.type) {
                case 'hero':
                    return true;
                case 'promotion':
                    return data.promotions?.some((p) => hasText(p.title));
                case 'featured_categories':
                    return data.categories?.some((c) => hasText(c.name));
                case 'featured_brands':
                    return data.brands?.some((b) => hasText(b.name));
                case 'featured_products':
                case 'product_showcase':
                    return (data.products?.length ?? 0) > 0;
                case 'store_highlights':
                    return data.items?.some((i) => hasText(i.title) || hasText(i.description));
                case 'brand_story':
                    return hasText(data.description);
                case 'cta':
                    return hasText(data.title);
                default:
                    return false;
            }
        });
    }, [sortedSections]);

    return (
        <div className="flex flex-col gap-4 pb-6">
            {mobileSections.map((section) => {
                const data = section.data || {};
                const config = section.configuration || {};
                switch (section.type) {
                    case 'hero':
                        return <MobileHero key={section.id || section.type} store={tenant} websiteInfo={websiteInfo} storefront={storefront} />;
                    case 'promotion':
                        return data.promotions?.some((p) => hasText(p.title))
                            ? <MobilePromotions key={section.id || section.type} promotions={data.promotions} />
                            : null;
                    case 'featured_categories':
                        return data.categories?.some((c) => hasText(c.name))
                            ? <MobileCategories key={section.id || section.type} categories={data.categories} title={config.title || 'Categories'} description={config.description || ''} />
                            : null;
                    case 'featured_brands':
                        return data.brands?.some((b) => hasText(b.name))
                            ? <MobileBrands key={section.id || section.type} brands={data.brands} title={config.title || 'Featured Brands'} description={config.description || ''} />
                            : null;
                    case 'featured_products':
                        return data.products?.length
                            ? <MobileFeaturedProducts key={section.id || section.type} products={data.products} title={config.title || 'Featured Products'} subtitle={config.description || ''} onAddToCart={onAddToCart} onSelectVariant={onSelectVariant} addingId={addingId} />
                            : null;
                    case 'product_showcase':
                        return data.products?.length
                            ? <MobileProductShowcase key={section.id || section.type} products={data.products} title={config.title || 'Product Showcase'} subtitle={config.description || ''} onAddToCart={onAddToCart} onSelectVariant={onSelectVariant} addingId={addingId} />
                            : null;
                    case 'store_highlights':
                        return data.items?.some((i) => hasText(i.title) || hasText(i.description))
                            ? <MobileStoreHighlights key={section.id || section.type} items={data.items} />
                            : null;
                    case 'brand_story':
                        return hasText(data.description)
                            ? <MobileBrandStory key={section.id || section.type} data={data} variant={section.variant !== 'default' ? section.variant : null} />
                            : null;
                    case 'cta':
                        return hasText(data.title)
                            ? <MobileCallToAction key={section.id || section.type} data={data} variant={section.variant !== 'default' ? section.variant : null} />
                            : null;
                    default:
                        return null;
                }
            })}
        </div>
    );
}