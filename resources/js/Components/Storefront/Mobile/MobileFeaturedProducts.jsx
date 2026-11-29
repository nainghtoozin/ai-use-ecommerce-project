import { Link, usePage } from '@inertiajs/react';
import MobileProductCard from '@/Components/Storefront/Mobile/MobileProductCard';
import MobileFeaturedProductCard from '@/Components/Storefront/Mobile/MobileFeaturedProductCard';

export default function MobileFeaturedProducts({ products, title, subtitle, variant = null, onAddToCart, onSelectVariant, addingId, carousel = true }) {
    const { storefront } = usePage().props;
    if (!products?.length) return null;

    const header = (
        <div className="mb-3 flex items-end justify-between gap-3 px-3">
            <div>
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{title || 'Featured Products'}</h2>
                {subtitle && <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>}
            </div>
            <Link
                href="/products"
                className="text-xs font-medium"
                style={{ color: 'var(--theme-color, #3B82F6)' }}
            >
                View All &rarr;
            </Link>
        </div>
    );

    if (!carousel) {
        return (
            <section>
                {header}
                <div className="grid grid-cols-2 gap-2.5 px-3">
                    {products.slice(0, 8).map((product) => (
                        <MobileProductCard
                            key={product.id}
                            product={product}
                            onAddToCart={onAddToCart}
                            onSelectVariant={onSelectVariant}
                            addingId={addingId}
                        />
                    ))}
                </div>
            </section>
        );
    }

    return (
        <section>
            {header}
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 px-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {products.slice(0, 8).map((product) => (
                    <MobileFeaturedProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={onAddToCart}
                        onSelectVariant={onSelectVariant}
                        addingId={addingId}
                    />
                ))}
            </div>
        </section>
    );
}