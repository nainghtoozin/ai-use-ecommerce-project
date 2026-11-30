import { useState } from 'react';
import { Search, X } from 'lucide-react';

export default function ComboSelector({ products, onSelect, excludeIds = [], mobile = false }) {
    const [search, setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    const filtered = products.filter((p) => {
        if (excludeIds.includes(p.id)) return false;
        if (!search) return true;
        return p.name.toLowerCase().includes(search.toLowerCase())
            || p.category_name?.toLowerCase().includes(search.toLowerCase());
    });

    function handleSelect(product, variant = null) {
        onSelect(product, variant);
        setSearch('');
        setIsOpen(false);
    }

    if (mobile) {
        return (
            <div className="relative">
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex w-full items-center gap-2 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 px-3 py-2.5 text-sm font-medium text-gray-500 transition-all hover:border-orange-400 hover:bg-orange-50/50 hover:text-orange-600 dark:text-gray-400"
                >
                    <Search className="h-4 w-4" />
                    Add product to combo...
                </button>

                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-20" onClick={() => { setIsOpen(false); setSearch(''); }} />
                        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white shadow-xl dark:bg-gray-900">
                            <div className="border-b border-gray-100 p-2.5 dark:border-gray-800">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search products..."
                                        className="w-full rounded-lg border border-gray-200 dark:border-gray-800 py-2 pl-9 pr-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <div className="max-h-72 overflow-y-auto">
                                {filtered.length === 0 ? (
                                    <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">No products found</div>
                                ) : (
                                    filtered.map((product) => (
                                        <div key={product.id} className="border-b border-gray-50 last:border-b-0 dark:border-gray-800">
                                            <button
                                                type="button"
                                                onClick={() => handleSelect(product)}
                                                className="flex w-full items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-950"
                                            >
                                                {product.photo1_url ? (
                                                    <img src={product.photo1_url} alt={product.name} className="h-8 w-8 flex-shrink-0 rounded-lg border border-gray-200 dark:border-gray-800 object-cover" />
                                                ) : (
                                                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
                                                        <Search className="h-4 w-4 text-gray-300" />
                                                    </div>
                                                )}
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{product.name}</p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {product.type === 'variable' ? 'Variable' : 'Single'}
                                                        {product.category_name && ` · ${product.category_name}`}
                                                    </p>
                                                </div>
                                                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{product.stock}</span>
                                            </button>

                                            {product.type === 'variable' && product.variants?.length > 0 && (
                                                <div className="space-y-0.5 bg-gray-50 py-1 pl-10 pr-3 dark:bg-gray-950/50">
                                                    {product.variants.map((v) => (
                                                        <button
                                                            key={v.id}
                                                            type="button"
                                                            onClick={() => handleSelect(product, v)}
                                                            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors hover:bg-white dark:hover:bg-gray-900"
                                                        >
                                                            <span className="truncate text-xs text-gray-500 dark:text-gray-400">{v.label}</span>
                                                            <span className="text-xs text-gray-400 dark:text-gray-500">{v.stock}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        );
    }

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center gap-2 px-3 py-2.5 md:px-4 md:py-3 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50/50 transition-all text-sm font-medium"
            >
                <Search className="w-4 h-4" />
                Add product to combo...
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-20" onClick={() => { setIsOpen(false); setSearch(''); }} />
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-800 z-30 overflow-hidden">
                        <div className="p-3 border-b border-gray-100 dark:border-gray-800">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search products..."
                                    className="w-full border border-gray-200 dark:border-gray-800 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="max-h-72 overflow-y-auto">
                            {filtered.length === 0 ? (
                                <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                                    No products found
                                </div>
                            ) : (
                                filtered.map((product) => (
                                    <div key={product.id} className="border-b border-gray-50 last:border-b-0">
                                        <button
                                            type="button"
                                            onClick={() => handleSelect(product)}
                                            className="w-full flex items-center gap-3 px-3 py-2.5 md:px-4 md:py-3 hover:bg-gray-50 dark:bg-gray-950 transition-colors text-left"
                                        >
                                            {product.photo1_url ? (
                                                <img src={product.photo1_url} alt={product.name} className="w-8 h-8 md:w-9 md:h-9 rounded-lg object-cover border border-gray-200 dark:border-gray-800" />
                                            ) : (
                                                <div className="w-8 h-8 md:w-9 md:h-9 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                                                    <Search className="w-4 h-4 text-gray-300" />
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{product.name}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {product.type === 'variable' ? 'Variable' : 'Single'}
                                                    {product.category_name && ` · ${product.category_name}`}
                                                </p>
                                            </div>
                                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{product.stock} in stock</span>
                                        </button>

                                        {product.type === 'variable' && product.variants?.length > 0 && (
                                            <div className="bg-gray-50 dark:bg-gray-950/50 pl-12 pr-4 py-1 space-y-0.5">
                                                {product.variants.map((v) => (
                                                    <button
                                                        key={v.id}
                                                        type="button"
                                                        onClick={() => handleSelect(product, v)}
                                                        className="w-full flex items-center gap-2 px-3 py-1.5 rounded hover:bg-white dark:bg-gray-900 transition-colors text-left"
                                                    >
                                                        <span className="text-xs text-gray-500 dark:text-gray-400 truncate flex-1">{v.label}</span>
                                                        <span className="text-xs text-gray-400 dark:text-gray-500">{v.stock} stk</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}


