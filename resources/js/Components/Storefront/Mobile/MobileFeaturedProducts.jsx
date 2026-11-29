import MobileProductCard from '@/Components/Storefront/Mobile/MobileProductCard';

export default function MobileFeaturedProducts({ products, title, subtitle, onAddToCart, onSelectVariant, addingId }) {
    if (!products?.length) return null;
    return (
        <section className="px-3">
            <div className="mb-2">
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{title || 'Featured Products'}</h2>
                {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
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