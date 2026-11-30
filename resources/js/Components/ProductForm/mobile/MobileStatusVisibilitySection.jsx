import FormError from '../FormError';
import { useEffect, useState } from 'react';

export default function MobileStatusVisibilitySection({ data, setData, errors }) {
    const [status, setStatus] = useState(data.status || 'active');

    useEffect(() => {
        setData('status', status);
    }, [status, setData]);

    return (
        <div className="space-y-3">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-3">Status</h3>
                <div className="flex gap-2">
                    {['active', 'draft', 'inactive'].map((option) => (
                        <button
                            key={option}
                            type="button"
                            onClick={() => setStatus(option)}
                            className={`flex-1 h-10 rounded-xl text-sm font-medium capitalize border transition-colors ${
                                status === option
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700'
                            }`}
                        >
                            {option}
                        </button>
                    ))}
                </div>
                {errors.status && <FormError>{errors.status}</FormError>}
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-2">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Featured & Visibility</h3>
                <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-700 dark:text-gray-300">Featured product</span>
                    <input
                        type="checkbox"
                        checked={data.featured ?? false}
                        onChange={(e) => setData('featured', e.target.checked)}
                        className="w-5 h-5 rounded border-gray-300 dark:border-gray-700 text-blue-600 focus:ring-blue-500"
                    />
                </label>
                <div className="flex items-center justify-between">
                    <label className="text-sm text-gray-600 dark:text-gray-400">Sort Order</label>
                    <input
                        type="number"
                        min="0"
                        value={data.sort_order ?? 0}
                        onChange={(e) => setData('sort_order', parseInt(e.target.value) || 0)}
                        className="w-24 rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm bg-white dark:bg-gray-900"
                    />
                </div>
            </div>
        </div>
    );
}