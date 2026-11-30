import { Head, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ProductFormMain from '@/Components/ProductForm/ProductFormMain';
import SidebarSection from '@/Components/ProductForm/SidebarSection';
import useProductForm from '@/Components/ProductForm/useProductForm';
import { adminUrl } from '@/Utils/adminUrl';

const TYPE_LABELS = {
    single: 'Single Product',
    variable: 'Variable Product',
    combo: 'Combo Product',
};

const TYPE_STYLES = {
    single: 'bg-blue-100 text-blue-700',
    variable: 'bg-purple-100 text-purple-700',
    combo: 'bg-orange-100 text-orange-700',
};

export default function ProductEdit({ product, categories, units = [], brands = [], selectableProducts = [], mediaLibrary = [] }) {
    const { auth } = usePage().props;
    if (!auth?.user?.permissions?.includes('products.edit')) {
        return <AdminLayout><div className="text-center py-16"><p className="text-red-600 font-semibold">Unauthorized</p></div></AdminLayout>;
    }
    const {
        formData,
        setData,
        variants,
        setVariants,
        comboItems,
        setComboItems,
        photo1File,
        setPhoto1File,
        photo2File,
        setPhoto2File,
        photo1MediaId,
        setPhoto1MediaId,
        photo2MediaId,
        setPhoto2MediaId,
        galleryFiles,
        setGalleryFiles,
        removedGalleryImages,
        setRemovedGalleryImages,
        seoImageFile,
        setSeoImageFile,
        removeSeoImage,
        setRemoveSeoImage,
        errors,
        processing,
        submit,
        cancel,
        existingPhoto1Url,
        existingPhoto2Url,
    } = useProductForm({ product });

    return (
        <AdminLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Edit Product</h2>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${TYPE_STYLES[product.type] || TYPE_STYLES.single}`}>
                                {TYPE_LABELS[product.type] || 'Single Product'}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Update product details</p>
                    </div>
                </div>
            }
        >
            <Head title={`Edit ${product.name}`} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 md:pb-6">
                <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
                    <div className="flex flex-col lg:flex-row gap-6">
                        <div className="flex-1 min-w-0">
                            <ProductFormMain
                                data={formData}
                                setData={setData}
                                errors={errors}
                                photo1File={photo1File}
                                setPhoto1File={setPhoto1File}
                                photo2File={photo2File}
                                setPhoto2File={setPhoto2File}
                                photo1MediaId={photo1MediaId}
                                setPhoto1MediaId={setPhoto1MediaId}
                                photo2MediaId={photo2MediaId}
                                setPhoto2MediaId={setPhoto2MediaId}
                                mediaLibrary={mediaLibrary}
                                galleryFiles={galleryFiles}
                                setGalleryFiles={setGalleryFiles}
                                removedGalleryImages={removedGalleryImages}
                                setRemovedGalleryImages={setRemovedGalleryImages}
                                seoImageFile={seoImageFile}
                                setSeoImageFile={setSeoImageFile}
                                removeSeoImage={removeSeoImage}
                                setRemoveSeoImage={setRemoveSeoImage}
                                variants={variants}
                                setVariants={setVariants}
                                comboItems={comboItems}
                                setComboItems={setComboItems}
                                selectableProducts={selectableProducts}
                                existingPhoto1Url={existingPhoto1Url}
                                existingPhoto2Url={existingPhoto2Url}
                                isEdit={true}
                            />
                        </div>

                        <div className="hidden md:block w-full lg:w-64 flex-shrink-0">
                            <SidebarSection
                                processing={processing}
                                isEdit
                                onSubmit={(e) => { e?.preventDefault?.(); submit(); }}
                                onCancel={cancel}
                                onDeleteUrl={adminUrl(`/admin/products/${product.id}`)}
                                data={formData}
                                photo1File={photo1File}
                                existingPhoto1Url={existingPhoto1Url}
                                variants={variants}
                            />
                        </div>
                    </div>
                </form>
            </div>
            {/* Mobile sticky action bar */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-4 py-3 flex gap-3" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}>
                <button type="button" onClick={cancel} className="flex-1 h-11 rounded-xl border border-gray-300 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Cancel
                </button>
                <button type="button" onClick={() => submit()} disabled={processing} className="flex-[2] h-11 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold disabled:opacity-50">
                    {processing ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
        </AdminLayout>
    );
}


