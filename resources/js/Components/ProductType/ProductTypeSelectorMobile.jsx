import { useState } from 'react';
import { Package, Layers, Gift, Lock, ArrowRight, ChevronLeft } from 'lucide-react';
import UpgradeModal from './UpgradeModal';

const PRODUCT_TYPE_CONFIG = [
    {
        id: 'single',
        icon: <Package className="w-5 h-5" />,
        title: 'Single Product',
        description: 'A standard product with one price, one SKU, and no variations.',
        features: ['Single price point', 'Simple inventory tracking', 'Ideal for most products'],
        featureKey: 'single_products',
    },
    {
        id: 'variable',
        icon: <Layers className="w-5 h-5" />,
        title: 'Variable Product',
        description: 'A product with multiple options like size, color, or material.',
        features: ['Size, color, and custom options', 'Individual pricing per variant', 'Variant-level inventory'],
        featureKey: 'variable_products',
    },
    {
        id: 'combo',
        icon: <Gift className="w-5 h-5" />,
        title: 'Combo / Bundle',
        description: 'Group multiple products together as a single purchasable bundle.',
        features: ['Bundle multiple items', 'Discounted bundle pricing', 'Inventory sync across products'],
        featureKey: 'combo_products',
    },
];

export default function ProductTypeSelectorMobile({ onSelect, onBack, availableTypes = ['single'], allTypes = ['single', 'variable', 'combo'], featureStatus = {}, allPlans = [] }) {
    const [selectedType, setSelectedType] = useState(null);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [lockedType, setLockedType] = useState(null);

    const types = PRODUCT_TYPE_CONFIG.filter((t) => allTypes.includes(t.id));

    const getFeatureInfo = (typeId) => {
        const config = PRODUCT_TYPE_CONFIG.find((t) => t.id === typeId);
        if (!config) return {};
        const status = featureStatus[config.featureKey] || {};
        return {
            isLocked: status.locked || !availableTypes.includes(typeId),
            upgradeHint: status.upgrade_hint || null,
        };
    };

    const handleTypeClick = (type) => {
        const info = getFeatureInfo(type.id);
        if (info.isLocked) {
            setLockedType({ id: type.id, title: type.title, upgradeHint: info.upgradeHint });
            setShowUpgradeModal(true);
            return;
        }
        setSelectedType(type.id);
    };

    const handleContinue = () => {
        if (selectedType) onSelect(selectedType);
    };

    return (
        <>
            <div className="space-y-4">
                <button type="button" onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
                    <ChevronLeft className="w-4 h-4" />
                    Back to Products
                </button>
                <div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Choose Product Type</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Select the type of product you want to create.</p>
                </div>

                <div className="space-y-3">
                    {types.map((type) => {
                        const info = getFeatureInfo(type.id);
                        const selected = selectedType === type.id;
                        return (
                            <button
                                key={type.id}
                                type="button"
                                onClick={() => handleTypeClick(type)}
                                className={`w-full text-left rounded-2xl border-2 p-4 transition-all ${info.isLocked ? 'border-gray-200 bg-gray-50' : selected ? 'border-blue-500 bg-blue-50/50 shadow-md shadow-blue-500/10' : 'border-gray-200 bg-white hover:border-blue-300'}`}
                            >
                                <div className="flex items-start gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${info.isLocked ? 'bg-gray-200 text-gray-400' : selected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                                        {type.icon}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className={`text-sm font-semibold ${info.isLocked ? 'text-gray-500' : 'text-gray-900 dark:text-gray-100'}`}>{type.title}</h3>
                                            {!info.isLocked && (
                                                <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selected ? 'border-blue-500 bg-blue-500' : 'border-gray-300'}`}>
                                                    {selected && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                                </span>
                                            )}
                                            {info.isLocked && <Lock className="w-4 h-4 text-gray-400 flex-shrink-0" />}
                                        </div>
                                        <p className={`text-xs mt-0.5 ${info.isLocked ? 'text-gray-400' : 'text-gray-500 dark:text-gray-400'}`}>{type.description}</p>
                                        {!info.isLocked && (
                                            <ul className="mt-2 space-y-1">
                                                {type.features.map((f, i) => (
                                                    <li key={i} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                                                        <svg className="w-3.5 h-3.5 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                                        {f}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                        {info.isLocked && info.upgradeHint && (
                                            <p className="mt-2 text-xs text-amber-600 font-medium">Upgrade to {info.upgradeHint} plan to unlock</p>
                                        )}
                                    </div>
                                </div>
                                {!info.isLocked && (
                                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-1 text-xs font-medium text-blue-600">
                                        <span>{selected ? 'Selected' : 'Select'}</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        {selectedType ? `Selected: ${types.find((t) => t.id === selectedType)?.title}` : 'Select a product type to continue'}
                    </p>
                    <div className="flex gap-2">
                        <button type="button" onClick={onBack} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg">
                            Cancel
                        </button>
                        <button type="button" onClick={handleContinue} disabled={!selectedType} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed">
                            Continue
                        </button>
                    </div>
                </div>
            </div>

            <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} featureName={lockedType?.title} upgradeHint={lockedType?.upgradeHint} plans={allPlans} />
        </>
    );
}