import FormError from '../FormError';
import RichTextEditor from '@/Components/editor/RichTextEditor';

export default function MobileDescriptionSection({ data, setData, errors, mediaLibrary = [] }) {
    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-2">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Description</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Detailed product information shown on the product detail page.</p>
            <RichTextEditor
                value={data.description || ''}
                onChange={(v) => setData('description', v)}
                placeholder="Write a detailed product description..."
                mediaLibrary={mediaLibrary}
                minHeight="160px"
                mobile
                error={!!errors.description}
            />
            {errors.description && <FormError>{errors.description}</FormError>}
        </div>
    );
}