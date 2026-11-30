import { useState, useCallback, useRef } from 'react';
import MediaDropzone from '../media/MediaDropzone';
import ImageThumbnail from '../media/ImageThumbnail';
import MediaLibraryPicker from '@/Components/MediaLibraryPicker';
import getImagePreviewUrl from '@/Utils/getImagePreviewUrl';

export default function MobileMediaGallerySection({
    errors,
    existingGalleryImages = [],
    galleryFiles,
    setGalleryFiles,
    removedGalleryImages,
    setRemovedGalleryImages,
    onGalleryOrderChange,
    mediaLibrary = [],
}) {
    const [libraryOpen, setLibraryOpen] = useState(false);

    const MAX_IMAGES = 10;
    const visibleExistingImages = existingGalleryImages.filter((path) => !removedGalleryImages.includes(path));
    const existingCount = visibleExistingImages.length;
    const totalImages = existingCount + galleryFiles.length;
    const attachedPaths = new Set(visibleExistingImages);
    const availableMedia = (mediaLibrary || []).filter((m) => !attachedPaths.has(m.path));

    const handleLibrarySelect = useCallback((item) => {
        if (!item?.path) return;
        if (attachedPaths.has(item.path)) return;
        const next = [...visibleExistingImages, item.path].slice(0, MAX_IMAGES);
        onGalleryOrderChange?.(next);
    }, [visibleExistingImages, onGalleryOrderChange]);

    const handleGalleryAdd = useCallback((files) => {
        setGalleryFiles((prev) => [...prev, ...files]);
    }, [setGalleryFiles]);

    const handleNewGalleryRemove = useCallback((index) => {
        setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    }, [setGalleryFiles]);

    const handleExistingRemove = useCallback((path) => {
        const newOrder = visibleExistingImages.filter((p) => p !== path);
        setRemovedGalleryImages((prev) => [...prev, path]);
        onGalleryOrderChange?.(newOrder);
    }, [visibleExistingImages, setRemovedGalleryImages, onGalleryOrderChange]);

    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-2">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                        Gallery Images
                        {totalImages > 0 && <span className="ml-1.5 text-xs font-normal text-gray-400">({totalImages}/{MAX_IMAGES})</span>}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {MAX_IMAGES - totalImages > 0 ? `${MAX_IMAGES - totalImages} slots remaining` : 'Maximum 10 images reached'}
                    </p>
                </div>
                {totalImages > 0 && (
                    <button
                        type="button"
                        onClick={() => {
                            setGalleryFiles([]);
                            setRemovedGalleryImages([...existingGalleryImages]);
                        }}
                        className="text-xs text-red-600 font-medium"
                    >
                        Clear all
                    </button>
                )}
            </div>

            {visibleExistingImages.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                    {visibleExistingImages.map((path, index) => (
                        <div key={path} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200">
                            <img src={getImagePreviewUrl(path)} alt={`Gallery ${index + 1}`} className="w-full h-full object-cover" />
                            <button
                                type="button"
                                onClick={() => handleExistingRemove(path)}
                                className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 text-gray-700 shadow"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                            <div className="absolute top-2 left-2">
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-medium">{index + 1}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {galleryFiles.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                    {galleryFiles.map((file, index) => (
                        <ImageThumbnail
                            key={`new-${index}`}
                            file={file}
                            index={index}
                            onRemove={handleNewGalleryRemove}
                            isFeatured={false}
                            canSetFeatured={false}
                            mobile
                        />
                    ))}
                </div>
            )}

            {totalImages < MAX_IMAGES && (
                <>
                    <MediaDropzone
                        onFilesAdd={handleGalleryAdd}
                        maxFiles={MAX_IMAGES}
                        existingCount={totalImages}
                        error={errors.gallery_images}
                        compact
                    />
                    <button
                        type="button"
                        onClick={() => setLibraryOpen(true)}
                        className="w-full flex items-center justify-center gap-2 h-11 rounded-xl bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                        <i className="bi bi-images"></i> Choose from Library
                    </button>
                </>
            )}
            <MediaLibraryPicker
                open={libraryOpen}
                onClose={() => setLibraryOpen(false)}
                media={availableMedia}
                selectedId={null}
                onSelect={handleLibrarySelect}
            />

            {totalImages >= MAX_IMAGES && (
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 px-4 py-3 text-center">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Maximum {MAX_IMAGES} images reached</p>
                </div>
            )}
        </div>
    );
}