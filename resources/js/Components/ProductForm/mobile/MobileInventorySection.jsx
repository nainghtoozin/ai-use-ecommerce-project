import FormError from '../FormError';
import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import FormInput from '../FormInput';

export default function MobileInventorySection({ data, setData, errors, isEdit = false }) {
    const { featureStatus = {}, warehouses = [] } = usePage().props;
    const inventoryEnabled = featureStatus.inventory_management?.enabled !== false;

    const defaultWarehouse = warehouses.find(w => w.is_default) || warehouses[0];
    const hasMultipleLocations = warehouses.length > 1;

    useEffect(() => {
        if (!isEdit && !data.warehouse_id && defaultWarehouse) {
            setData('warehouse_id', String(defaultWarehouse.id));
        }
    }, []);

    if (!inventoryEnabled) return null;

    const isVariable = data.product_type === 'variable';
    const isCombo = data.product_type === 'combo';
    if (isVariable || isCombo) return null;

    const stockValue = parseInt(data.stock) || 0;
    const lowStockThreshold = parseInt(data.low_stock_alert) || 5;
    const isLowStock = stockValue > 0 && stockValue <= lowStockThreshold;
    const isOutOfStock = stockValue === 0;

    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Inventory</h3>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    isOutOfStock ? 'bg-red-100 text-red-700' : isLowStock ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isOutOfStock ? 'bg-red-500' : isLowStock ? 'bg-amber-500' : 'bg-green-500'}`} />
                    {isOutOfStock ? 'Out of stock' : isLowStock ? 'Low stock' : `${stockValue} in stock`}
                </span>
            </div>

            {isEdit ? (
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Current Stock</label>
                    <div className="flex items-center gap-3">
                        <span className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{stockValue}</span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">units</span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Manage stock through Stock Movements.</p>
                </div>
            ) : (
                <FormInput
                    label="Opening Stock"
                    name="stock"
                    type="number"
                    value={data.stock ?? 0}
                    onChange={(e) => setData('stock', e.target.value)}
                    placeholder="0"
                    error={errors.stock}
                    min="0"
                    inputMode="numeric"
                    helpText="Initial stock quantity"
                />
            )}

            {hasMultipleLocations ? (
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Inventory Location</label>
                    <select
                        name="warehouse_id"
                        value={data.warehouse_id || ''}
                        onChange={(e) => setData('warehouse_id', e.target.value)}
                        className={`w-full rounded-xl border px-3 py-3 text-sm bg-white dark:bg-gray-900 ${errors.warehouse_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 dark:border-gray-700'}`}
                    >
                        {warehouses.map((wh) => (
                            <option key={wh.id} value={wh.id}>
                                {wh.name}{wh.code ? ` (${wh.code})` : ''}{wh.is_default ? ' — Primary' : ''}
                            </option>
                        ))}
                    </select>
                    {errors.warehouse_id && <FormError>{errors.warehouse_id}</FormError>}
                </div>
            ) : (
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Inventory Location</label>
                    <div className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 px-3 py-3 text-sm text-gray-700 dark:text-gray-300">
                        {defaultWarehouse?.name || 'Primary Store'}
                    </div>
                    <input type="hidden" name="warehouse_id" value={data.warehouse_id || defaultWarehouse?.id || ''} />
                </div>
            )}

            <FormInput
                label="Low Stock Alert Threshold"
                name="low_stock_alert"
                type="number"
                value={data.low_stock_alert ?? 5}
                onChange={(e) => setData('low_stock_alert', e.target.value)}
                placeholder="5"
                error={errors.low_stock_alert}
                min="0"
                inputMode="numeric"
                helpText="Alert when stock drops below this"
            />

            {(isLowStock || isOutOfStock) && (
                <div className={`rounded-xl border px-4 py-3 ${isOutOfStock ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
                    <p className={`text-sm font-medium ${isOutOfStock ? 'text-red-800' : 'text-amber-800'}`}>
                        {isOutOfStock ? 'This product is out of stock' : `Only ${stockValue} item${stockValue !== 1 ? 's' : ''} remaining`}
                    </p>
                </div>
            )}
        </div>
    );
}