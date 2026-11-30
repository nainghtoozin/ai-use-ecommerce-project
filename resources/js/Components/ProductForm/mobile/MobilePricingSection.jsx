import FormInput from '../FormInput';

export default function MobilePricingSection({ data, setData, errors }) {
    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-3">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Pricing</h3>
            <FormInput
                label="Sale Price"
                name="price"
                type="number"
                value={data.price}
                onChange={(e) => setData('price', e.target.value)}
                placeholder="0.00"
                error={errors.price}
                required
                step="0.01"
                min="0"
                inputMode="decimal"
            />
            <FormInput
                label="Compare at Price"
                name="base_price"
                type="number"
                value={data.base_price}
                onChange={(e) => setData('base_price', e.target.value)}
                placeholder="0.00"
                error={errors.base_price}
                step="0.01"
                min="0"
                inputMode="decimal"
                helpText="Original price before discount"
            />
            <FormInput
                label="Cost per Item"
                name="cost_price"
                type="number"
                value={data.cost_price || ''}
                onChange={(e) => setData('cost_price', e.target.value)}
                placeholder="0.00"
                error={errors.cost_price}
                step="0.01"
                min="0"
                inputMode="decimal"
                helpText="Customers won't see this price"
            />
            {data.price && data.base_price && parseFloat(data.price) < parseFloat(data.base_price) && (
                <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3">
                    <p className="text-sm text-green-700">
                        Customers save{' '}
                        <span className="font-semibold">
                            {Math.round(((1 - parseFloat(data.price) / parseFloat(data.base_price)) * 100)).toFixed(0)}%
                        </span>
                        {' '}off the compare price
                    </p>
                </div>
            )}
        </div>
    );
}