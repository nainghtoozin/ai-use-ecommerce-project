import FormError from '../FormError';
import { useEffect, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import FormInput from '../FormInput';
import RichTextEditor from '@/Components/editor/RichTextEditor';
import { Image, Upload, X } from 'lucide-react';
import getImagePreviewUrl from '@/Utils/getImagePreviewUrl';
import MediaLibraryPicker from '@/Components/MediaLibraryPicker';

function slugify(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function MobileImageUpload({ name, value, onChange, error, accept = 'image/jpeg,image/png,image/webp', maxSize = 2, media = [], mediaId = null, onMediaSelect = null, onMediaClear = null }) {
    const [preview, setPreview] = useState(null);
    const [libraryUrl, setLibraryUrl] = useState(null);
    const [libraryOpen, setLibraryOpen] = useState(false);
    const inputRef = useRef(null);

    const existingUrl = typeof value === 'string' && value ? value : null;
    const previewUrl = preview || libraryUrl || getImagePreviewUrl(existingUrl);

    const handleFile = (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) return;
        const maxBytes = maxSize * 1024 * 1024;
        if (file.size > maxBytes) return;
        const reader = new FileReader();
        reader.onload = (ev) => setPreview(ev.target.result);
        reader.readAsDataURL(file);
        setLibraryUrl(null);
        if (onMediaClear) onMediaClear();
        if (onChange) onChange(file);
    };

    const handleInputChange = (e) => {
        const file = e.target.files?.[0];
        handleFile(file);
    };

    const handleRemove = () => {
        if (inputRef.current) inputRef.current.value = '';
        setPreview(null);
        setLibraryUrl(null);
        if (onMediaClear) onMediaClear();
        if (onChange) onChange(null);
    };

    const handleLibrarySelect = (item) => {
        if (inputRef.current) inputRef.current.value = '';
        setPreview(null);
        setLibraryUrl(item.url || null);
        if (onMediaSelect) onMediaSelect(item);
    };

    return (
        <div className="flex items-start gap-3">
            <div className="w-24 h-24 flex-shrink-0 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-gray-950">
                {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                    <Image className="w-7 h-7 text-gray-400 dark:text-gray-500" />
                )}
            </div>
            <div className="flex-1 flex flex-col gap-2 min-w-0">
                <label className="cursor-pointer">
                    <span className="flex items-center justify-center gap-2 w-full h-10 rounded-xl bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 active:bg-gray-100">
                        <Upload className="w-4 h-4" />
                        {existingUrl || preview || libraryUrl ? 'Change Image' : 'Upload Image'}
                    </span>
                    <input ref={inputRef} type="file" name={name} accept={accept} onChange={handleInputChange} className="hidden" />
                </label>
                {onMediaSelect && (
                    <button
                        type="button"
                        onClick={() => setLibraryOpen(true)}
                        className={`flex items-center justify-center gap-2 w-full h-10 rounded-xl border text-sm font-medium transition-colors ${mediaId ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300'}`}
                    >
                        <i className="bi bi-images"></i>
                        Choose from Library
                    </button>
                )}
                {mediaId ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 w-fit">
                        From library
                    </span>
                ) : null}
                {(existingUrl || preview || libraryUrl) && (
                    <button type="button" onClick={handleRemove} className="flex items-center justify-center gap-1 w-full h-9 text-sm text-red-600">
                        <X className="w-4 h-4" /> Remove
                    </button>
                )}
                <p className="text-xs text-gray-400">PNG, JPG, WebP, max {maxSize}MB</p>
                {error && <FormError>{error}</FormError>}
            </div>
            {onMediaSelect && (
                <MediaLibraryPicker
                    open={libraryOpen}
                    onClose={() => setLibraryOpen(false)}
                    media={media}
                    selectedId={mediaId}
                    onSelect={handleLibrarySelect}
                />
            )}
        </div>
    );
}

export default function MobileBasicInfoSection({ data, setData, errors, photo1File, setPhoto1File, existingPhoto1Url, photo2File, setPhoto2File, existingPhoto2Url, mediaLibrary = [], photo1MediaId = null, setPhoto1MediaId = null, photo2MediaId = null, setPhoto2MediaId = null }) {
    const { units = [], categories = [], brands = [] } = usePage().props;
    const isGeneratingSlug = useRef(true);

    useEffect(() => {
        if (isGeneratingSlug.current && data.name) {
            const generated = slugify(data.name);
            if (generated && !data.slug) {
                setData('slug', generated);
            }
        }
        isGeneratingSlug.current = false;
    }, []);

    return (
        <div className="space-y-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-3">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Basic Information</h3>

                <FormInput
                    label="Product Name"
                    name="name"
                    value={data.name}
                    onChange={(e) => {
                        setData('name', e.target.value);
                        if (!data.slug) {
                            setData('slug', slugify(e.target.value));
                        }
                    }}
                    placeholder="Enter product name"
                    error={errors.name}
                    required
                />

                <div className="grid grid-cols-2 gap-3">
                    <FormInput
                        label="SKU"
                        name="sku"
                        value={data.sku || ''}
                        onChange={(e) => setData('sku', e.target.value)}
                        placeholder="Auto"
                        error={errors.sku}
                    />
                    <FormInput
                        label="Barcode"
                        name="barcode"
                        value={data.barcode || ''}
                        onChange={(e) => setData('barcode', e.target.value)}
                        placeholder="Optional"
                        error={errors.barcode}
                    />
                </div>

                <input type="hidden" name="slug" value={data.slug || ''} />

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Category <span className="text-red-500">*</span>
                    </label>
                    <select
                        name="category_id"
                        value={data.category_id}
                        onChange={(e) => setData('category_id', e.target.value)}
                        className={`w-full rounded-xl border px-3 py-3 text-sm bg-white dark:bg-gray-900 ${errors.category_id ? "border-red-300 focus:ring-red-500" : "border-gray-300 dark:border-gray-700"}`}
                    >
                        <option value="">Select category</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>
                    {errors.category_id && <FormError>{errors.category_id}</FormError>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Brand</label>
                        <select
                            name="brand_id"
                            value={data.brand_id}
                            onChange={(e) => setData('brand_id', e.target.value)}
                            className={`w-full rounded-xl border px-3 py-3 text-sm bg-white dark:bg-gray-900 ${errors.brand_id ? "border-red-300 focus:ring-red-500" : "border-gray-300 dark:border-gray-700"}`}
                        >
                            <option value="">No brand</option>
                            {brands.map((brand) => (
                                <option key={brand.id} value={brand.id}>{brand.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Unit</label>
                        <select
                            name="unit_id"
                            value={data.unit_id}
                            onChange={(e) => setData('unit_id', e.target.value)}
                            className={`w-full rounded-xl border px-3 py-3 text-sm bg-white dark:bg-gray-900 ${errors.unit_id ? "border-red-300 focus:ring-red-500" : "border-gray-300 dark:border-gray-700"}`}
                        >
                            <option value="">No unit</option>
                            {units.map((unit) => (
                                <option key={unit.id} value={unit.id}>
                                    {unit.name} ({unit.short_name})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Short Description</label>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Brief summary for listings.</p>
                    <RichTextEditor
                        value={data.short_description || ''}
                        onChange={(v) => setData('short_description', v)}
                        placeholder="Brief summary..."
                        minHeight="80px"
                        mobile
                        error={!!errors.short_description}
                    />
                    {errors.short_description && <FormError>{errors.short_description}</FormError>}
                </div>

                {data.product_type === 'combo' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                        <RichTextEditor
                            value={data.description || ''}
                            onChange={(v) => setData('description', v)}
                            placeholder="Detailed description of the bundle..."
                            minHeight="100px"
                            mobile
                            error={!!errors.description}
                        />
                        {errors.description && <FormError>{errors.description}</FormError>}
                    </div>
                )}
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-3">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Primary Product Image <span className="text-red-500">*</span></h3>
                <MobileImageUpload
                    name="photo1"
                    value={photo1File || existingPhoto1Url}
                    onChange={setPhoto1File}
                    error={errors.photo1}
                    media={mediaLibrary}
                    mediaId={photo1MediaId}
                    onMediaSelect={setPhoto1MediaId ? (item) => { setPhoto1File(null); setPhoto1MediaId(item.id); } : null}
                    onMediaClear={setPhoto1MediaId ? () => setPhoto1MediaId('') : null}
                />
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-3">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Secondary Product Image</h3>
                <MobileImageUpload
                    name="photo2"
                    value={photo2File || existingPhoto2Url}
                    onChange={setPhoto2File}
                    error={errors.photo2}
                    media={mediaLibrary}
                    mediaId={photo2MediaId}
                    onMediaSelect={setPhoto2MediaId ? (item) => { setPhoto2File(null); setPhoto2MediaId(item.id); } : null}
                    onMediaClear={setPhoto2MediaId ? () => setPhoto2MediaId('') : null}
                />
            </div>

        </div>
    );
}