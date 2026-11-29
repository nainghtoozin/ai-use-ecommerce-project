import { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { Heart, ShoppingCart, ArrowRight, Check, Loader2 } from 'lucide-react';
import { useWishlist } from '@/Hooks/useWishlist';
import { formatCurrency, getCurrencyConfig } from '@/Utils/currency';
import { assetUrl } from '@/Utils/helpers';

export default function MobileFeaturedProductCard({ product, onAddToCart, onSelectVariant, addingId }) {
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
            setTimeout(() => setJustAdded(false), 1400);
        } catch (error) {
            // Keep the button in its normal state if the request fails.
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
        <article
            className="w-[72%] shrink-0 snap-start overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900"
            style={{ borderRadius: 'var(--storefront-radius-card, 1.5rem)' }}
        >
            <Link href={productUrl} className="block">
                <div className="relative aspect-[5/3] overflow-hidden bg-gray-50 dark:bg-gray-800">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={product.name}
                            className="h-full w-full object-contain p-4"
                            loading="lazy"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-300 text-sm">
                            No image
                        </div>
                    )}

                    {(product.promotion_badge || product.is_flash_sale) && (
                        <span className="absolute left-3 top-3 rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-bold text-white shadow-md">
                            {product.is_flash_sale ? 'Flash' : (product.promotion_badge || 'Sale')}
                        </span>
                    )}

                    <button
                        onClick={handleWishlist}
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur"
                        aria-label={optimisticWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                        <Heart
                            className="h-4 w-4"
                            style={optimisticWishlisted
                                ? { fill: 'var(--theme-color, #3B82F6)', color: 'var(--theme-color, #3B82F6)' }
                                : { color: 'var(--theme-color, #3B82F6)' }}
                        />
                    </button>
                </div>
            </Link>

            <div className="p-3">
                {product.category?.name && (
                    <span className="inline-block rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                        {product.category.name}
                    </span>
                )}
                <Link href={productUrl}>
                    <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-gray-900 dark:text-gray-100">
                        {product.name}
                    </h3>
                </Link>
                {product.brand?.name && (
                    <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">{product.brand.name}</p>
                )}

                <div className="mt-2 flex items-end gap-2">
                    <span className="text-lg font-extrabold text-gray-900 dark:text-gray-100">
                        {formatCurrency(displayPrice, cc)}
                    </span>
                    {originalPrice !== null && originalPrice > displayPrice && (
                        <span className="text-[11px] text-gray-400 line-through">
                            {formatCurrency(originalPrice, cc)}
                        </span>
                    )}
                </div>

                {product.stock !== undefined && !isOutOfStock && (
                    <p className="mt-1 text-[11px] font-medium text-green-600">
                        {Number(product.stock) <= 10 ? `Only ${product.stock} left` : 'In Stock'}
                    </p>
                )}
                {isOutOfStock && (
                    <p className="mt-1 text-[11px] font-medium text-red-500">
                        {labels.out_of_stock || 'Out of Stock'}
                    </p>
                )}

                <div className="mt-3 flex gap-2">
                    <button
                        onClick={handleAddToCart}
                        disabled={addingId === product.id || isAdding || isOutOfStock}
                        className="group relative flex h-11 flex-[65] items-center justify-center gap-2 overflow-hidden rounded-2xl px-3 text-sm font-semibold text-white shadow-md transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed motion-reduce:transition-none motion-reduce:transform-none"
                        style={{
                            background: 'linear-gradient(135deg, var(--theme-color, #3B82F6), var(--storefront-color-secondary, #1D4ED8))',
                            borderRadius: 'var(--storefront-radius-button, 0.875rem)',
                        }}
                    >
                        {addingId === product.id || isAdding ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span className="truncate">Adding...</span>
                            </>
                        ) : justAdded ? (
                            <>
                                <Check className="h-4 w-4 transition-transform duration-200 group-active:translate-x-0.5" />
                                <span className="truncate">Added</span>
                            </>
                        ) : (
                            <>
                                <ShoppingCart className="h-4 w-4 transition-transform duration-200 group-active:-translate-y-0.5" />
                                <span className="truncate">{labels.add_to_cart || 'Add to Cart'}</span>
                            </>
                        )}
                    </button>
                    <Link
                        href={productUrl}
                        className="flex h-11 flex-[35] items-center justify-center gap-1.5 rounded-2xl border bg-white text-sm font-semibold transition-all duration-200 active:scale-[0.97] dark:bg-gray-900 motion-reduce:transition-none motion-reduce:transform-none"
                        style={{
                            borderColor: 'var(--theme-color, #3B82F6)',
                            color: 'var(--theme-color, #3B82F6)',
                            borderRadius: 'var(--storefront-radius-button, 0.875rem)',
                        }}
                    >
                        <span className="truncate">View</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                </div>
            </div>
        </article>
    );
}