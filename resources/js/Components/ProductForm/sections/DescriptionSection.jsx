import FormError from '../FormError';
import RichTextEditor from '@/Components/editor/RichTextEditor';

export default function DescriptionSection({ data, setData, errors, mediaLibrary = [] }) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Full Description
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Detailed product information shown on the product detail page.</p>
            <RichTextEditor
                value={data.description || ''}
                onChange={(v) => setData('description', v)}
                placeholder="Write a detailed product description..."
                mediaLibrary={mediaLibrary}
                minHeight="200px"
                error={!!errors.description}
            />
            {errors.description && <FormError>{errors.description}</FormError>}
        </div>
    );
}


