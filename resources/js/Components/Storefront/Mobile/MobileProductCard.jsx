import { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/Hooks/useWishlist';
import { useBuyNow, buyNowKey } from '@/Hooks/useBuyNow';
import { formatCurrency, getCurrencyConfig } from '@/Utils/currency';
import { assetUrl } from '@/Utils/helpers';

export default function MobileProductCard({ product, onAddToCart, onSelectVariant, addingId }) {
    const { props } = usePage();
    const { auth, tenant, wishlisted_ids = [], storefront } = props;
    const labels = storefront?.content?.labels || {};
    const cc = getCurrencyConfig(props.platform_setting, props.website_info);
    const { toggleWishlist } = useWishlist();
    const { buyNow, buyingKey } = useBuyNow();
    const [isAdding, setIsAdding] = useState(false);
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
        if (addingId === product.id || isAdding) return;
        if (isVariable) {
            if (onSelectVariant) onSelectVariant(product);
            return;
        }
        setIsAdding(true);
        if (onAddToCart) await onAddToCart(product.id, { name: product.name, image: product.photo1_url || null });
        setIsAdding(false);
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

    const handleBuyNow = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isOutOfStock) return;
        if (isVariable) {
            if (onSelectVariant) onSelectVariant(product);
            return;
        }
        buyNow({ productId: product.id, quantity: 1 });
    };

    const image = product.photo1_url || product.photo1 || product.image || '';
    const imageUrl = image ? assetUrl(image, false) : '';

    return (
        <div
            className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col"
            style={{ borderRadius: 'var(--storefront-radius-card, 0.75rem)' }}
        >
            <Link href={productUrl} className="block">
                <div className="relative aspect-square bg-gray-50 dark:bg-gray-800 overflow-hidden">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">No image</div>
                    )}

                    {(product.promotion_badge || product.is_flash_sale) && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full shadow-sm">
                            {product.is_flash_sale ? 'Flash' : (product.promotion_badge || 'Sale')}
                        </span>
                    )}

                    {isOutOfStock && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="px-2 py-1 bg-red-500 text-white text-[10px] font-semibold rounded-full">
                                {labels.out_of_stock || 'Out of Stock'}
                            </span>
                        </div>
                    )}

                    <button
                        onClick={handleWishlist}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm"
                        aria-label={optimisticWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                        <Heart
                            className="w-4 h-4"
                            style={optimisticWishlisted
                                ? { fill: 'var(--theme-color, #3B82F6)', color: 'var(--theme-color, #3B82F6)' }
                                : { color: 'var(--theme-color, #3B82F6)' }}
                        />
                    </button>
                </div>
            </Link>

            <div className="p-2.5 flex flex-col gap-1 flex-1">
                {product.category?.name && (
                    <span className="text-[10px] uppercase tracking-wide text-gray-400 truncate">{product.category.name}</span>
                )}
                <Link href={productUrl}>
                    <h3 className="text-xs font-semibold text-gray-900 dark:text-gray-100 line-clamp-2 leading-snug">{product.name}</h3>
                </Link>
                {product.brand?.name && (
                    <p className="text-[10px] text-gray-500 truncate">{product.brand.name}</p>
                )}

                <div className="flex items-baseline gap-1.5 flex-wrap mt-0.5">
                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatCurrency(displayPrice, cc)}</span>
                    {originalPrice !== null && originalPrice > displayPrice && (
                        <span className="text-[10px] text-gray-400 line-through">{formatCurrency(originalPrice, cc)}</span>
                    )}
                </div>

                {product.stock !== undefined && !isOutOfStock && (
                    <p className="text-[10px] font-medium text-green-600">
                        {Number(product.stock) <= 10 ? `Only ${product.stock} left` : 'In Stock'}
                    </p>
                )}

                <div className="mt-2 grid grid-cols-2 gap-1.5">
                    <button
                        onClick={handleAddToCart}
                        disabled={addingId === product.id || isAdding || isOutOfStock}
                        className="py-2 text-[11px] font-semibold rounded-lg text-white disabled:opacity-50"
                        style={{ backgroundColor: 'var(--theme-color, #3B82F6)', borderRadius: 'var(--storefront-radius-button, 0.5rem)' }}
                    >
                        {addingId === product.id || isAdding ? 'Adding...' : (labels.add_to_cart || 'Add')}
                    </button>
                    <button
                        onClick={handleBuyNow}
                        disabled={buyingKey === buyNowKey(product.id, null) || isOutOfStock}
                        className="py-2 text-[11px] font-semibold rounded-lg border disabled:opacity-50"
                        style={{ borderColor: 'var(--theme-color, #3B82F6)', color: 'var(--theme-color, #3B82F6)', borderRadius: 'var(--storefront-radius-button, 0.5rem)' }}
                    >
                        {buyingKey === buyNowKey(product.id, null) ? '...' : (labels.buy_now || 'Buy')}
                    </button>
                </div>
            </div>
        </div>
    );
}