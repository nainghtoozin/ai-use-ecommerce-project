function icon(name) {
    return { truck: '🚚', shield: '🛡️', headset: '🎧', heart: '❤️', star: '⭐' }[name] || '✨';
}

export default function MobileStoreHighlights({ items = [] }) {
    if (!items?.length) return null;
    const visible = items.filter((item) => item.title || item.description);
    if (!visible.length) return null;
    return (
        <section className="px-3">
            <div className="grid grid-cols-2 gap-2">
                {visible.map((item, index) => (
                    <div
                        key={`${item.title}-${index}`}
                        className="p-3 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm"
                    >
                        <div className="text-lg" style={{ color: 'var(--theme-color, #3B82F6)' }}>{icon(item.icon)}</div>
                        <h3 className="mt-1 text-xs font-semibold text-gray-900 dark:text-gray-100">{item.title}</h3>
                        {item.description && <p className="mt-0.5 text-[11px] text-gray-500 line-clamp-2">{item.description}</p>}
                    </div>
                ))}
            </div>
        </section>
    );
}