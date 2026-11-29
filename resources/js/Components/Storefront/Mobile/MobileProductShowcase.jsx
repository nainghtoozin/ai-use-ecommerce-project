import { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { Heart, ShoppingCart, ArrowRight, Loader2, Check } from 'lucide-react';
import { useWishlist } from '@/Hooks/useWishlist';
import { formatCurrency, getCurrencyConfig } from '@/Utils/currency';
import { assetUrl } from '@/Utils/helpers';

function ShowcaseCard({ product, onAddToCart, onSelectVariant, addingId }) {
    const { props } = usePage();
    const { auth, tenant, wishlisted_ids = [], storefront } = props;
    const labels = storefront?.content?.labels || {};
    const cc = getCurrencyConfig(props.platform_setting, props.website_info);
    const { toggleWishlist } = useWishlist();
    const [isAdding, setIsAdding] = useState(false);
    const [justAdded, setJustAdded] = useState(false);
    const [optimisticWishlisted, setOptimisticWishlisted] = useState(wishlisted_ids.includes(product.id));

    const productUrl = tenant?.slug
        ? `/store/${tenant.slug}/products/${product.id}`
        : `/client/product/${product.id}`;

    const isVariable = !!product.is_variable;
    const isOutOfStock = product.stock_status === 'out_of_stock'
        || (product.stock !== undefined && Number(product.stock) <= 0 && !isVariable);

    const basePrice = Number(product.price ?? 0);
    const promoPrice = product.promotion_price != null ? Number(product.promotion_price) : null;
    const hasPromo = promoPrice !== null && promoPrice < basePrice;
    const flashPrice = product.is_flash_sale && product.flash_sale_price != null ? Number(product.flash_sale_price) : null;
    const hasFlash = flashPrice !== null;
    const displayPrice = hasFlash ? flashPrice : (hasPromo ? promoPrice : basePrice);
    const originalPrice = hasFlash
        ? (product.flash_sale_original_price ?? basePrice)
        : (hasPromo ? basePrice : null);

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (addingId === product.id || isAdding || isOutOfStock) return;
        if (isVariable) {
            if (onSelectVariant) onSelectVariant(product);
            return;
        }
        setIsAdding(true);
        try {
            if (onAddToCart) await onAddToCart(product.id, { name: product.name, image: product.photo1_url || null });
            setJustAdded(true);
            setTimeout(() => setJustAdded(false), 1200);
        } catch (error) {
            // Keep normal state on failure.
        } finally {
            setIsAdding(false);
        }
    };

    const handleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!auth?.user) {
            router.visit(tenant?.slug ? `/store/${tenant.slug}/login` : '/login');
            return;
        }
        setOptimisticWishlisted((prev) => !prev);
        toggleWishlist(product.id, optimisticWishlisted);
    };

    const image = product.photo1_url || product.photo1 || product.image || '';
    const imageUrl = image ? assetUrl(image, false) : '';

    return (
        <article className="w-[180px] shrink-0 snap-start overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <Link href={productUrl} className="block">
                <div className="relative aspect-square overflow-hidden bg-gray-50 dark:bg-gray-800">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={product.name}
                            className="h-full w-full object-contain p-3"
                            loading="lazy"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-300 text-xs">
                            No image
                        </div>
                    )}

                    {(product.promotion_badge || product.is_flash_sale) && (
                        <span className="absolute left-2 top-2 rounded-full bg-red-500 px-2 py-0.5 text-[9px] font-bold text-white shadow-sm">
                            {product.is_flash_sale ? 'Flash' : (product.promotion_badge || 'Sale')}
                        </span>
                    )}

                    <button
                        onClick={handleWishlist}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur"
                        aria-label={optimisticWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                        <Heart
                            className="h-3.5 w-3.5"
                            style={optimisticWishlisted
                                ? { fill: 'var(--theme-color, #3B82F6)', color: 'var(--theme-color, #3B82F6)' }
                                : { color: 'var(--theme-color, #3B82F6)' }}
                        />
                    </button>
                </div>
            </Link>

            <div className="p-2.5">
                {product.category?.name && (
                    <span className="text-[9px] font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
                        {product.category.name}
                    </span>
                )}
                <Link href={productUrl}>
                    <h3 className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-gray-900 dark:text-gray-100">
                        {product.name}
                    </h3>
                </Link>
                {product.brand?.name && (
                    <p className="mt-0.5 text-[10px] text-gray-500 dark:text-gray-400">{product.brand.name}</p>
                )}

                <div className="mt-1.5 flex items-end gap-1.5">
                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {formatCurrency(displayPrice, cc)}
                    </span>
                    {originalPrice !== null && originalPrice > displayPrice && (
                        <span className="text-[10px] text-gray-400 line-through">
                            {formatCurrency(originalPrice, cc)}
                        </span>
                    )}
                </div>

                {product.stock !== undefined && !isOutOfStock && (
                    <p className="mt-1 text-[10px] font-medium text-green-600">
                        {Number(product.stock) <= 10 ? `Only ${product.stock} left` : 'In Stock'}
                    </p>
                )}
                {isOutOfStock && (
                    <p className="mt-1 text-[10px] font-medium text-red-500">
                        {labels.out_of_stock || 'Out of Stock'}
                    </p>
                )}

                <div className="mt-2 flex gap-1.5">
                    <button
                        onClick={handleAddToCart}
                        disabled={addingId === product.id || isAdding || isOutOfStock}
                        className="flex h-9 flex-1 items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-semibold text-white shadow-sm transition-transform active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            backgroundColor: 'var(--theme-color, #3B82F6)',
                            borderRadius: 'var(--storefront-radius-button, 0.625rem)',
                        }}
                    >
                        {addingId === product.id || isAdding ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : justAdded ? (
                            <Check className="h-3.5 w-3.5" />
                        ) : (
                            <ShoppingCart className="h-3.5 w-3.5" />
                        )}
                        <span className="truncate">
                            {addingId === product.id || isAdding
                                ? 'Adding...'
                                : justAdded
                                    ? 'Added'
                                    : (labels.add_to_cart || 'Add')}
                        </span>
                    </button>
                    <Link
                        href={productUrl}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border transition-colors"
                        style={{
                            borderColor: 'var(--theme-color, #3B82F6)',
                            color: 'var(--theme-color, #3B82F6)',
                            borderRadius: 'var(--storefront-radius-button, 0.625rem)',
                        }}
                    >
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default function MobileProductShowcase({ products, title, subtitle, onAddToCart, onSelectVariant, addingId }) {
    if (!products?.length) return null;

    return (
        <section className="px-3">
            <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                    <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{title || 'Product Showcase'}</h2>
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
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {products.slice(0, 8).map((product) => (
                    <ShowcaseCard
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