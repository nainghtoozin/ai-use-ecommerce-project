import { AlertCircle } from 'lucide-react';

export default function FormError({ id, children, className = '' }) {
    if (!children) return null;

    return (
        <p
            id={id}
            role="alert"
            className={`mt-1 flex items-start gap-1.5 text-xs leading-5 text-red-600 dark:text-red-400 ${className}`}
        >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 md:hidden" aria-hidden="true" />
            <span className="break-words">{children}</span>
        </p>
    );
}