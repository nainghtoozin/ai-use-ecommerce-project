function icon(name) {
    return { truck: '🚚', shield: '🛡️', headset: '🎧', heart: '❤️', star: '⭐' }[name] || '✨';
}

function HighlightCard({ item, horizontal = false }) {
    return (
        <div className={`rounded-2xl border border-gray-100 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900 ${horizontal ? 'flex items-center gap-3' : ''}`}>
            <div className={`flex shrink-0 items-center justify-center rounded-xl bg-gray-50 text-lg dark:bg-gray-800 ${horizontal ? 'h-11 w-11' : 'h-10 w-10'}`}>
                <span style={{ color: 'var(--theme-color, #3B82F6)' }}>{icon(item.icon)}</span>
            </div>
            <div className="min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{item.title}</h3>
                {item.description && (
                    <p className="mt-0.5 text-xs leading-relaxed text-gray-500 line-clamp-2 dark:text-gray-400">
                        {item.description}
                    </p>
                )}
            </div>
        </div>
    );
}

export default function MobileStoreHighlights({ items = [] }) {
    const visible = (items || []).filter((item) => item.title || item.description);
    if (!visible.length) return null;

    if (visible.length === 1) {
        return (
            <section className="px-3">
                <HighlightCard item={visible[0]} horizontal />
            </section>
        );
    }

    if (visible.length === 2) {
        return (
            <section className="px-3">
                <div className="grid grid-cols-2 gap-2">
                    {visible.map((item, index) => (
                        <HighlightCard key={`${item.title}-${index}`} item={item} />
                    ))}
                </div>
            </section>
        );
    }

    return (
        <section className="px-3">
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {visible.map((item, index) => (
                    <div key={`${item.title}-${index}`} className="w-[46%] shrink-0 snap-start">
                        <HighlightCard item={item} />
                    </div>
                ))}
            </div>
        </section>
    );
}