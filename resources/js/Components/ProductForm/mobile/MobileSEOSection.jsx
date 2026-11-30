import FormError from '../FormError';
import FormInput from '../FormInput';
import FormTextarea from '../FormTextarea';
import getImagePreviewUrl from '@/Utils/getImagePreviewUrl';

export default function MobileSEOSection({
    data,
    setData,
    errors,
    seoImageFile,
    setSeoImageFile,
    removeSeoImage,
    setRemoveSeoImage,
    existingSeoImageUrl = null,
}) {
    const previewUrl = seoImageFile
        ? URL.createObjectURL(seoImageFile)
        : (existingSeoImageUrl && !removeSeoImage ? getImagePreviewUrl(existingSeoImageUrl) : null);

    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-3">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Search Engine Listing</h3>
            <FormInput
                label="SEO Title"
                name="seo_title"
                value={data.seo_title || ''}
                onChange={(e) => setData('seo_title', e.target.value)}
                placeholder="SEO title (defaults to product name)"
                error={errors.seo_title}
                helpText="Recommended: 50-60 characters"
            />
            <FormTextarea
                label="SEO Description"
                name="seo_description"
                value={data.seo_description || ''}
                onChange={(e) => setData('seo_description', e.target.value)}
                placeholder="Brief description for search engine results"
                error={errors.seo_description}
                rows={3}
                helpText="Recommended: 150-160 characters"
            />
            <FormInput
                label="SEO Keywords"
                name="seo_keywords"
                value={data.seo_keywords || ''}
                onChange={(e) => setData('seo_keywords', e.target.value)}
                placeholder="keyword1, keyword2, keyword3"
                error={errors.seo_keywords}
                helpText="Comma-separated list of keywords"
            />
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">SEO Image</label>
                {previewUrl ? (
                    <div className="flex items-center gap-3">
                        <img src={previewUrl} alt="SEO preview" className="w-20 h-20 rounded-xl object-cover border border-gray-200 dark:border-gray-800" />
                        <button
                            type="button"
                            onClick={() => { setSeoImageFile(null); setRemoveSeoImage(true); }}
                            className="text-sm text-red-600 font-medium"
                        >
                            Remove
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = 'image/jpeg,image/png,image/webp';
                            input.onchange = (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    setSeoImageFile(file);
                                    setRemoveSeoImage(false);
                                }
                            };
                            input.click();
                        }}
                        className="w-full h-11 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400 font-medium"
                    >
                        Choose Image
                    </button>
                )}
                {errors.seo_image && <FormError>{errors.seo_image}</FormError>}
            </div>
        </div>
    );
}