import { useState, useEffect } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { adminUrl } from '@/Utils/adminUrl';
import ComboViewDetail from '@/Components/ProductView/ComboViewDetail';
import ProductImagePlaceholder from '@/Components/ProductImagePlaceholder';
import { usePermission } from '@/Hooks/usePermission';
import {
    Eye,
    Edit3,
    ArrowLeft,
    Package,
    Layers,
    Gift,
    DollarSign,
    BarChart3,
    Tag,
    Globe,
    Calendar,
    TrendingDown,
    AlertCircle,
    Trash2,
} from 'lucide-react';

const TYPE_ICONS = {
    single: Package,
    variable: Layers,
    combo: Gift,
};

const TYPE_COLORS = {
    single: 'bg-blue-50 text-blue-700 ring-blue-600/10',
    variable: 'bg-purple-50 text-purple-700 ring-purple-600/10',
    combo: 'bg-orange-50 text-orange-700 ring-orange-600/10',
};

const TYPE_LABELS = {
    single: '📦 Single',
    variable: '🎨 Variable',
    combo: '🧩 Bundle',
};

import { formatCurrency } from '@/Utils/currency';
function formatPrice(price) {
    return formatCurrency(price);
}

function getVariantStockStatus(stock) {
    if (stock <= 0) return { label: 'Out of Stock', bg: 'bg-red-50', text: 'text-red-700', ring: 'ring-red-600/10', dot: 'bg-red-500' };
    if (stock <= 5) return { label: 'Low Stock', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-600/10', dot: 'bg-amber-500' };
    return { label: 'In Stock', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-600/10', dot: 'bg-emerald-500' };
}

function getProductStockStatus(product) {
    const total = product.effective_stock ?? product.stock ?? 0;
    if (total <= 0) return { label: 'Out of Stock', color: 'red', bg: 'bg-red-50', text: 'text-red-700', ring: 'ring-red-600/10', dot: 'bg-red-500' };
    if (total <= 10) return { label: 'Low Stock', color: 'amber', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-600/10', dot: 'bg-amber-500' };
    return { label: 'In Stock', color: 'green', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-600/10', dot: 'bg-emerald-500' };
}

function VariantLabel({ attrs }) {
    const values = attrs ? Object.values(attrs) : [];
    if (values.length === 0) return null;
    return (
        <div className="flex flex-wrap gap-1">
            {values.map((val, i) => (
                <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                    {val}
                </span>
            ))}
        </div>
    );
}

export default function ProductShow({ product, relatedCombos = [] }) {
    const { can } = usePermission();
    const TypeIcon = TYPE_ICONS[product.type] || Package;
    const typeConfig = TYPE_COLORS[product.type] || TYPE_COLORS.single;
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const isVariable = product.type === 'variable';
    const isCombo = product.type === 'combo';
    const isSingle = product.type === 'single';

    const totalStock = product.effective_stock ?? product.stock ?? 0;
    const stockStatus = getProductStockStatus(product);

    const variants = product.variants || [];
    const comboItems = product.combo_items || [];
    const safeRelatedCombos = relatedCombos || [];

    const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));
    useEffect(() => {
        const handler = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handler);
        return () => window.removeEventListener('resize', handler);
    }, []);

    let priceRange = null;
    if (isVariable && variants.length > 0) {
        const prices = variants.map(v => v.price || product.price || 0).filter(p => p > 0);
        if (prices.length > 0) {
            priceRange = {
                min: Math.min(...prices),
                max: Math.max(...prices),
            };
        }
    }

    if (isMobile) {
        const gallery = product.gallery_images_url || product.gallery_images || [];
        const mobileStatus = product.status === 'active' ? 'Active' : product.status === 'draft' ? 'Draft' : 'Inactive';

        return (
            <AdminLayout>
                <Head title={product.name} />
                <div className="space-y-3 px-3 py-4 pb-6">
                    <div className="flex items-center gap-2">
                        <Link href={adminUrl('/admin/products')} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
                            <ArrowLeft className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                        </Link>
                        <div className="min-w-0 flex-1">
                            <h1 className="truncate text-lg font-semibold text-gray-900 dark:text-gray-100">{product.name}</h1>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${typeConfig}`}>{TYPE_LABELS[product.type] || 'Single'}</span>
                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${product.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{mobileStatus}</span>
                            </div>
                        </div>
                        <div className="flex flex-shrink-0 items-center gap-2">
                            {can('products.edit') && (
                                <Link href={adminUrl(`/admin/products/${product.id}/edit`)} className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700">
                                    <Edit3 className="h-3.5 w-3.5" />
                                    Edit
                                </Link>
                            )}
                            {can('products.delete') && (
                                <button type="button" onClick={() => setDeleteModalOpen(true)} className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-red-300 bg-white px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:bg-gray-900">
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Delete
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
                        {product.photo1_url ? (
                            <img src={product.photo1_url} alt={product.name} className="aspect-[4/3] max-h-[180px] w-full rounded-xl bg-gray-50 object-contain dark:bg-gray-950" />
                        ) : (
                            <div className="flex aspect-[4/3] max-h-[180px] w-full items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
                                <Package className="h-8 w-8 text-gray-300" />
                            </div>
                        )}
                        {gallery.length > 0 && (
                            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                                {gallery.map((url, idx) => (
                                    <img key={idx} src={url} alt={`Gallery ${idx + 1}`} className="h-16 w-16 flex-shrink-0 rounded-lg border border-gray-200 object-cover dark:border-gray-800" />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">SKU</p>
                                <p className="font-medium text-gray-900 dark:text-gray-100">{product.sku || '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Category</p>
                                <p className="font-medium text-gray-900 dark:text-gray-100">{product.category?.name || '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Brand</p>
                                <p className="font-medium text-gray-900 dark:text-gray-100">{product.brand?.name || '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Unit</p>
                                <p className="font-medium text-gray-900 dark:text-gray-100">{product.unit?.short_name || '—'}</p>
                            </div>
                        </div>
                    </div>

                    {isSingle && (
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
                            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Pricing & Inventory</h2>
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Selling Price</p>
                                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{formatPrice(product.price)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Stock</p>
                                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{product.stock} {product.unit?.short_name || ''}</p>
                                </div>
                            </div>
                            {product.base_price && product.base_price > product.price && (
                                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Compare at: {formatPrice(product.base_price)}</p>
                            )}
                        </div>
                    )}

                    {isVariable && (
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Variants</h2>
                                <span className="text-xs text-gray-500 dark:text-gray-400">{variants.length} variant{variants.length !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Total Stock</p>
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{totalStock}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Price Range</p>
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{priceRange ? `${formatPrice(priceRange.min)} - ${formatPrice(priceRange.max)}` : formatPrice(product.price)}</p>
                                </div>
                            </div>
                            <div className="mt-3 space-y-2">
                                {variants.map((variant) => (
                                    <div key={variant.id} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 p-3">
                                        <div className="flex flex-wrap gap-1">
                                            <VariantLabel attrs={variant.attributes || {}} />
                                        </div>
                                        <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                                            <div>
                                                <p className="text-gray-500 dark:text-gray-400">SKU</p>
                                                <p className="font-medium text-gray-900 dark:text-gray-100">{variant.sku || '—'}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500 dark:text-gray-400">Price</p>
                                                <p className="font-medium text-gray-900 dark:text-gray-100">{variant.price ? formatPrice(variant.price) : 'Base'}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500 dark:text-gray-400">Stock</p>
                                                <p className="font-medium text-gray-900 dark:text-gray-100">{variant.stock ?? 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {isCombo && (
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
                            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Combo Summary</h2>
                            <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Components</p>
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{product.combo_summary?.item_count ?? comboItems.length}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Bundle Stock</p>
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{product.combo_availability?.available_stock ?? 0}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Bundle Price</p>
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{formatPrice(product.price)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Base Value</p>
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{formatPrice(product.combo_summary?.base_price ?? 0)}</p>
                                </div>
                            </div>
                            {comboItems.length > 0 && (
                                <div className="mt-3 space-y-2">
                                    {comboItems.map((item, idx) => (
                                        <div key={item.id || idx} className="flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 p-2">
                                            {item.combo_product?.photo1_url ? (
                                                <img src={item.combo_product.photo1_url} alt={item.combo_product?.name} className="h-10 w-10 rounded-lg object-cover" />
                                            ) : (
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-200"><Package className="h-4 w-4 text-gray-400" /></div>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{item.combo_product?.name || 'Unknown'}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Qty: {item.quantity}</p>
                                            </div>
                                            <p className="text-xs font-medium text-gray-900 dark:text-gray-100">{formatPrice(item.linked_variant ? item.linked_variant.price : item.combo_product?.price)}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {product.description && (
                        <details className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
                            <summary className="cursor-pointer text-sm font-semibold text-gray-900 dark:text-gray-100">Description</summary>
                            <div className="prose prose-sm mt-2 max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: product.description }} />
                        </details>
                    )}

                    {(product.seo_title || product.seo_description || product.seo_keywords || product.seo_image_url) && (
                        <details className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
                            <summary className="cursor-pointer text-sm font-semibold text-gray-900 dark:text-gray-100">Search Engine Listing</summary>
                            <div className="mt-2 space-y-2">
                                {product.seo_title && (
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">SEO Title</p>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">{product.seo_title}</p>
                                    </div>
                                )}
                                {product.seo_description && (
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">SEO Description</p>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">{product.seo_description}</p>
                                    </div>
                                )}
                                {product.seo_keywords && (
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">SEO Keywords</p>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">{product.seo_keywords}</p>
                                    </div>
                                )}
                                {product.seo_image_url && (
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">SEO Image</p>
                                        <img src={product.seo_image_url} alt="SEO" className="mt-1 h-20 w-20 rounded-lg border border-gray-200 object-cover dark:border-gray-800" />
                                    </div>
                                )}
                            </div>
                        </details>
                    )}
                </div>

                {deleteModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl max-w-md w-full p-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Delete Product</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">This action cannot be undone.</p>
                            <div className="flex gap-3 justify-end">
                                <button onClick={() => setDeleteModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
                                {!product.has_orders && (
                                    <button onClick={() => router.delete(adminUrl(`/admin/products/${product.id}`), { onSuccess: () => setDeleteModalOpen(false) })} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors">Delete</button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </AdminLayout>
        );
    }

    return (
        <AdminLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={adminUrl('/admin/products')}
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </Link>
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 truncate max-w-md">{product.name}</h2>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ${typeConfig}`}>
                                    {TYPE_LABELS[product.type] || 'Single'}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Product details and overview</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {can('products.edit') && (
                            <Link
                                href={adminUrl(`/admin/products/${product.id}/edit`)}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                            >
                                <Edit3 className="w-4 h-4" />
                                Edit
                            </Link>
                        )}
                        {can('products.delete') && (
                            <button
                                onClick={() => setDeleteModalOpen(true)}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-900 border border-red-300 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors"
                            >
                                Delete
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={product.name} />

            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 md:py-6">
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Main Content */}
                    <div className="flex-1 min-w-0 space-y-6">
                        {/* Images */}
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                            <div className="px-3 py-3 md:px-5 md:py-4 border-b border-gray-100 dark:border-gray-800">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Images</h3>
                            </div>
                            <div className="px-3 py-4 md:px-5 md:py-5">
                                <div>
                                    {product.photo1_url ? (
                                        <div className="mb-4">
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">Featured Image</p>
                                            <img
                                                src={product.photo1_url}
                                                alt={product.name}
                                                className="w-full max-w-md h-40 md:h-48 object-cover rounded-lg border border-gray-200 dark:border-gray-800"
                                            />
                                        </div>
                                    ) : (
                                        <div className="mb-4">
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">Featured Image</p>
                                            <div className="w-full max-w-md h-40 md:h-48 rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950">
                                                <ProductImagePlaceholder className="w-full h-full" />
                                            </div>
                                        </div>
                                    )}

                                    {(product.gallery_images_url || product.gallery_images)?.length > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">Gallery Images ({product.gallery_images.length})</p>
                                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
                                                {(product.gallery_images_url || product.gallery_images).map((url, idx) => (
                                                    <img
                                                        key={idx}
                                                        src={url}
                                                        alt={`Gallery ${idx + 1}`}
                                                        className="w-full h-20 md:h-24 object-cover rounded-lg border border-gray-200 dark:border-gray-800"
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        {product.description && (
                            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                <div className="px-3 py-3 md:px-5 md:py-4 border-b border-gray-100 dark:border-gray-800">
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Description</h3>
                                </div>
                                <div className="px-3 py-4 md:px-5 md:py-5 prose prose-sm max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: product.description }} />
                            </div>
                        )}

                        {/* ── Variable Product: Pricing Summary + Variant Table ── */}
                        {isVariable && (
                            <>
                                {/* Pricing Summary */}
                                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                    <div className="px-3 py-3 md:px-5 md:py-4 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center gap-2">
                                            <DollarSign className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Pricing</h3>
                                        </div>
                                    </div>
                                    <div className="px-3 py-4 md:px-5 md:py-5">
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Base Price</p>
                                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{formatPrice(product.price)}</p>
                                            </div>
                                            {priceRange && priceRange.min !== priceRange.max && (
                                                <>
                                                    <div>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Price Range</p>
                                                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                            {formatPrice(priceRange.min)} — {formatPrice(priceRange.max)}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Spread</p>
                                                        <div className="flex items-center gap-1">
                                                            <TrendingDown className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{formatPrice(priceRange.max - priceRange.min)}</p>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                            {product.base_price && product.base_price > product.price && (
                                                <div>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Compare at Price</p>
                                                    <p className="text-lg font-medium text-gray-500 dark:text-gray-400 line-through">{formatPrice(product.base_price)}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Variant Summary Cards */}
                                {variants.length > 0 && (
                                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                        <div className="px-3 py-3 md:px-5 md:py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Layers className="w-4 h-4 text-purple-500" />
                                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Variants</h3>
                                            </div>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">{variants.length} variant{variants.length !== 1 ? 's' : ''}</span>
                                        </div>
                                        <div className="px-3 py-4 md:px-5 md:py-5">
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5">
                                                <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800">
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Variants</p>
                                                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{variants.length}</p>
                                                </div>
                                                <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800">
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Units</p>
                                                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalStock}</p>
                                                </div>
                                                <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 col-span-2 sm:col-span-1">
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Stock Status</p>
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ${stockStatus.bg} ${stockStatus.text} ${stockStatus.ring}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${stockStatus.dot}`} />
                                                        {stockStatus.label}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Variant Table */}
                                            <div className="overflow-x-auto -mx-5 sm:mx-0">
                                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                                                    <thead className="bg-gray-50 dark:bg-gray-950">
                                                        <tr>
                                                            <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Variant</th>
                                                            <th className="hidden sm:table-cell px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">SKU</th>
                                                            <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Price</th>
                                                            <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Stock</th>
                                                            <th className="hidden sm:table-cell px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-gray-100 bg-white dark:bg-gray-900">
                                                        {variants.map((variant) => {
                                                            const vStockStatus = getVariantStockStatus(variant.stock ?? 0);
                                                            const attrs = variant.attributes || {};
                                                            return (
                                                                <tr key={variant.id} className="hover:bg-gray-50 dark:bg-gray-950/50 transition-colors">
                                                                    <td className="px-4 py-3">
                                                                        <div className="space-y-1">
                                                                            <VariantLabel attrs={attrs} />
                                                                        </div>
                                                                    </td>
                                                                    <td className="hidden sm:table-cell px-4 py-3">
                                                                        <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
                                                                            {variant.sku || '—'}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-4 py-3">
                                                                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                                            {variant.price ? formatPrice(variant.price) : (
                                                                                <span className="text-gray-400 dark:text-gray-500 italic">Uses base</span>
                                                                            )}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-4 py-3">
                                                                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{variant.stock ?? 0}</span>
                                                                    </td>
                                                                    <td className="hidden sm:table-cell px-4 py-3">
                                                                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ring-1 ${vStockStatus.bg} ${vStockStatus.text} ${vStockStatus.ring}`}>
                                                                            <span className={`w-1.5 h-1.5 rounded-full ${vStockStatus.dot}`} />
                                                                            {vStockStatus.label}
                                                                        </span>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Empty variant state */}
                                {variants.length === 0 && (
                                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                        <div className="px-5 py-12 text-center">
                                            <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center mx-auto mb-4">
                                                <Layers className="w-8 h-8 text-purple-300" />
                                            </div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">No variants defined</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">This variable product has no variants yet.</p>
                                    {can('products.edit') && (
                                        <Link
                                            href={adminUrl(`/admin/products/${product.id}/edit`)}
                                            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                            Add Variants
                                        </Link>
                                    )}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {/* ── Single Product: Pricing + Inventory ── */}
                        {isSingle && (
                            <>
                                {/* Pricing */}
                                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                    <div className="px-3 py-3 md:px-5 md:py-4 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center gap-2">
                                            <DollarSign className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Pricing</h3>
                                        </div>
                                    </div>
                                    <div className="px-3 py-4 md:px-5 md:py-5">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Selling Price</p>
                                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{formatPrice(product.price)}</p>
                                            </div>
                                            {product.base_price && product.base_price > product.price && (
                                                <div>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Compare at Price</p>
                                                    <p className="text-lg font-medium text-gray-500 dark:text-gray-400 line-through">{formatPrice(product.base_price)}</p>
                                                </div>
                                            )}
                                        </div>
                                        {product.base_price && product.base_price > product.price && (
                                            <div className="mt-3 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                                Save {formatPrice(product.base_price - product.price)}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Inventory */}
                                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                    <div className="px-3 py-3 md:px-5 md:py-4 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center gap-2">
                                            <BarChart3 className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Inventory</h3>
                                        </div>
                                    </div>
                                    <div className="px-3 py-4 md:px-5 md:py-5">
                                        <div className="grid grid-cols-3 gap-4">
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Stock</p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">{product.stock} {product.unit?.short_name || ''}</span>
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                                        product.stock === 0 ? 'bg-red-100 text-red-700' :
                                                        product.stock < 10 ? 'bg-amber-100 text-amber-700' :
                                                        'bg-green-100 text-green-700'
                                                    }`}>
                                                        {product.stock === 0 ? 'Out of Stock' : product.stock < 10 ? 'Low' : 'In Stock'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                        {/* ── Combo: Full Bundle View ── */}
                        {isCombo && comboItems.length > 0 && <ComboViewDetail product={product} />}

                        {isCombo && comboItems.length === 0 && (
                            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                <div className="px-5 py-12 text-center">
                                    <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center mx-auto mb-4">
                                        <Gift className="w-8 h-8 text-orange-300" />
                                    </div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">No components added</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">This combo product has no items yet.</p>
                                    {can('products.edit') && (
                                        <Link
                                            href={adminUrl(`/admin/products/${product.id}/edit`)}
                                            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                            Add Components
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ── Variant Inventory Summary (for variable products) ── */}
                        {isVariable && variants.length > 0 && (
                            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                <div className="px-3 py-3 md:px-5 md:py-4 border-b border-gray-100 dark:border-gray-800">
                                    <div className="flex items-center gap-2">
                                        <BarChart3 className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Inventory Summary</h3>
                                    </div>
                                </div>
                                <div className="px-3 py-4 md:px-5 md:py-5">
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Layers className="w-3.5 h-3.5 text-purple-500" />
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Variants</p>
                                            </div>
                                            <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{variants.length}</p>
                                        </div>
                                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800">
                                            <div className="flex items-center gap-2 mb-1">
                                                <BarChart3 className="w-3.5 h-3.5 text-blue-500" />
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Total Units</p>
                                            </div>
                                            <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{totalStock} {product.unit?.short_name || ''}</p>
                                        </div>
                                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                                            </div>
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ${stockStatus.bg} ${stockStatus.text} ${stockStatus.ring}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${stockStatus.dot}`} />
                                                {stockStatus.label}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── Related Combos ── */}
                        {safeRelatedCombos.length > 0 && (
                            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                <div className="px-3 py-3 md:px-5 md:py-4 border-b border-gray-100 dark:border-gray-800">
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Included in Combos ({safeRelatedCombos.length})</h3>
                                </div>
                                <div className="px-3 py-4 md:px-5 md:py-5">
                                    <div className="space-y-2">
                                        {safeRelatedCombos.map((combo) => (
                                            <Link
                                                key={combo.id}
                                                href={adminUrl(`/admin/products/${combo.id}`)}
                                                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:bg-gray-950 transition-colors"
                                            >
                                                <div className="flex items-center gap-3">
                                                    {combo.photo1_url ? (
                                                        <img src={combo.photo1_url} alt={combo.name} className="w-10 h-10 rounded-lg object-cover" />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center">
                                                            <Gift className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{combo.name}</p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">{formatPrice(combo.price)}</p>
                                                    </div>
                                                </div>
                                                <span className="text-xs text-blue-600">View →</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="w-full lg:w-80 flex-shrink-0 space-y-4">
                        {/* Status */}
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Status</h3>
                            </div>
                            <div className="px-4 py-4">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                                    product.status === 'active'
                                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10'
                                        : product.status === 'draft'
                                            ? 'bg-gray-100 text-gray-600 ring-1 ring-gray-600/10'
                                            : 'bg-gray-100 text-gray-600 ring-1 ring-gray-600/10'
                                }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${product.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                                    {product.status === 'active' ? 'Active' : product.status === 'draft' ? 'Draft' : 'Inactive'}
                                </span>
                            </div>
                        </div>

                        {/* Type */}
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Product Type</h3>
                            </div>
                            <div className="px-4 py-4">
                                <div className="flex items-center gap-2.5">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${typeConfig}`}>
                                        <TypeIcon className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm text-gray-700 dark:text-gray-300">{TYPE_LABELS[product.type] || 'Single'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Inventory Quick View */}
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Inventory</h3>
                            </div>
                            <div className="px-4 py-4">
                                {isVariable ? (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Total Variant Stock</span>
                                            <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{totalStock} pcs</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Variants</span>
                                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{variants.length}</span>
                                        </div>
                                        <hr className="border-gray-100 dark:border-gray-800" />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ring-1 ${stockStatus.bg} ${stockStatus.text} ${stockStatus.ring}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${stockStatus.dot}`} />
                                                {stockStatus.label}
                                            </span>
                                        </div>
                                    </div>
                                ) : isCombo ? (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Bundle Stock</span>
                                            <span className={`text-lg font-bold ${product.combo_availability?.available_stock <= 0 ? 'text-red-600' : product.combo_availability?.available_stock <= 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                                {product.combo_availability?.available_stock ?? 0}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Components</span>
                                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{product.combo_summary?.item_count ?? comboItems.length}</span>
                                        </div>
                                        {product.combo_availability?.bottleneck && (
                                            <>
                                                <hr className="border-gray-100 dark:border-gray-800" />
                                                <div>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Limited by</p>
                                                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">
                                                        {product.combo_availability.bottleneck.product_name}
                                                        {product.combo_availability.bottleneck.variant_label ? ` (${product.combo_availability.bottleneck.variant_label})` : ''}
                                                    </p>
                                                </div>
                                            </>
                                        )}
                                        <hr className="border-gray-100 dark:border-gray-800" />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ring-1 ${stockStatus.bg} ${stockStatus.text} ${stockStatus.ring}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${stockStatus.dot}`} />
                                                {stockStatus.label}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Stock</span>
                                            <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{product.stock} {product.unit?.short_name || ''}</span>
                                        </div>
                                        <hr className="border-gray-100 dark:border-gray-800" />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                                product.stock === 0 ? 'bg-red-100 text-red-700' :
                                                product.stock < 10 ? 'bg-amber-100 text-amber-700' :
                                                'bg-green-100 text-green-700'
                                            }`}>
                                                {product.stock === 0 ? 'Out of Stock' : product.stock < 10 ? 'Low' : 'In Stock'}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Organization */}
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Organization</h3>
                            </div>
                            <div className="px-4 py-4 space-y-3">
                                {product.category && (
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Category</p>
                                        <div className="flex items-center gap-2">
                                            <Tag className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                            <span className="text-sm text-gray-700 dark:text-gray-300">{product.category.name}</span>
                                        </div>
                                    </div>
                                )}
                                {product.unit && (
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Unit</p>
                                        <div className="flex items-center gap-2">
                                            <Package className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                            <span className="text-sm text-gray-700 dark:text-gray-300">{product.unit.short_name}</span>
                                        </div>
                                    </div>
                                )}
                                {product.brand && (
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Brand</p>
                                        <div className="flex items-center gap-2">
                                            <Layers className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                            <span className="text-sm text-gray-700 dark:text-gray-300">{product.brand.name}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* SEO */}
                        {(product.seo_title || product.seo_description || product.seo_keywords || product.seo_image_url) && (
                            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                                    <div className="flex items-center gap-2">
                                        <Globe className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">SEO</h3>
                                    </div>
                                </div>
                                <div className="px-4 py-4 space-y-3">
                                    {product.seo_title && (
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">SEO Title</p>
                                            <p className="text-sm text-gray-700 dark:text-gray-300">{product.seo_title}</p>
                                        </div>
                                    )}
                                    {product.seo_description && (
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">SEO Description</p>
                                            <p className="text-sm text-gray-700 dark:text-gray-300">{product.seo_description}</p>
                                        </div>
                                    )}
                                    {product.seo_keywords && (
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">SEO Keywords</p>
                                            <p className="text-sm text-gray-700 dark:text-gray-300">{product.seo_keywords}</p>
                                        </div>
                                    )}
                                    {product.seo_image_url && (
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">SEO Image</p>
                                            <img src={product.seo_image_url} alt="SEO" className="w-24 h-24 rounded-lg object-cover border border-gray-200 dark:border-gray-800 mt-1" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Meta Info */}
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Details</h3>
                                </div>
                            </div>
                            <div className="px-4 py-4 space-y-3">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Created</p>
                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                        {new Date(product.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Last Updated</p>
                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                        {new Date(product.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Product ID</p>
                                    <p className="text-sm font-mono text-gray-700 dark:text-gray-300">#{product.id}</p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="sticky bottom-4">
                            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-4 space-y-3">
                                {can('products.edit') && (
                                    <Link
                                        href={adminUrl(`/admin/products/${product.id}/edit`)}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                        Edit Product
                                    </Link>
                                )}
                                <Link
                                    href={adminUrl('/admin/products')}
                                    className="w-full px-4 py-2.5 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors text-center block"
                                >
                                    Back to Products
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {deleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl max-w-md w-full p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                                <AlertCircle className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Delete Product</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">This action cannot be undone</p>
                            </div>
                        </div>
                        <div className="mb-6 p-3 rounded-lg bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800">
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                Are you sure you want to delete <strong>{product.name}</strong>?
                            </p>
                            {product.has_orders ? (
                                <div className="mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200">
                                    <p className="text-xs text-red-700 font-medium">Cannot delete this product</p>
                                    <p className="text-xs text-red-600 mt-0.5">This product exists in customer orders and cannot be deleted. Deactivate it instead.</p>
                                </div>
                            ) : (
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                    This will permanently remove the product, its images, variants, and combo relationships.
                                </p>
                            )}
                        </div>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setDeleteModalOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            {!product.has_orders && (
                                <button
                                    onClick={() => router.delete(adminUrl(`/admin/products/${product.id}`), {
                                        onSuccess: () => setDeleteModalOpen(false),
                                    })}
                                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                                >
                                    Delete Product
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}


