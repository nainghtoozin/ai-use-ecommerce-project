import { useState, useMemo, useEffect } from 'react';
import CollapseCard from '@/Components/CollapseCard';
import BasicInfoSection from './sections/BasicInfoSection';
import InventorySection from './sections/InventorySection';
import DescriptionSection from './sections/DescriptionSection';
import MediaSection from './sections/MediaSection';
import SEOSection from './sections/SEOSection';
import VariantSection from './Variants/VariantSection';
import ComboBuilder from './Combo/ComboBuilder';
import ComboSummary from './Combo/ComboSummary';
import ComboPricingCard from './Combo/ComboPricingCard';
import MobileBasicInfoSection from './mobile/MobileBasicInfoSection';
import MobilePricingSection from './mobile/MobilePricingSection';
import MobileInventorySection from './mobile/MobileInventorySection';
import MobileSEOSection from './mobile/MobileSEOSection';
import MobileDescriptionSection from './mobile/MobileDescriptionSection';
import MobileMediaGallerySection from './mobile/MobileMediaGallerySection';
import MobileStatusVisibilitySection from './mobile/MobileStatusVisibilitySection';

export default function ProductFormMain({
    data,
    setData,
    errors,
    photo1File,
    setPhoto1File,
    photo2File,
    setPhoto2File,
    photo1MediaId = null,
    setPhoto1MediaId = null,
    photo2MediaId = null,
    setPhoto2MediaId = null,
    mediaLibrary = [],
    galleryFiles,
    setGalleryFiles,
    removedGalleryImages,
    setRemovedGalleryImages,
    seoImageFile,
    setSeoImageFile,
    removeSeoImage,
    setRemoveSeoImage,
    variants,
    setVariants,
    existingPhoto1Url,
    existingPhoto2Url,
    comboItems = [],
    setComboItems,
    selectableProducts = [],
    isEdit = false,
}) {
    const [descOpen, setDescOpen] = useState(false);
    const [seoOpen, setSeoOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));
    useEffect(() => {
        const handler = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handler);
        return () => window.removeEventListener('resize', handler);
    }, []);

    const isVariable = data.product_type === 'variable';
    const isCombo = data.product_type === 'combo';

    const comboItemsWithSubtotals = comboItems.map((item) => ({
        ...item,
        subtotal: (item.unit_price || 0) * (item.quantity || 1),
    }));

    const estimatedCost = comboItemsWithSubtotals.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    const descCharCount = (data.description || '').length;
    const hasSeoData = data.seo_title || data.seo_description || data.seo_keywords;

    const comboAvailability = useMemo(() => {
        if (comboItems.length === 0) {
            return { maxCombos: 0, bottleneck: null, outOfStock: [], lowStock: [] };
        }

        let maxCombos = Infinity;
        let bottleneck = null;
        const outOfStock = [];
        const lowStock = [];

        comboItems.forEach((item) => {
            const required = item.quantity || 1;
            const available = item.stock_available || 0;
            const canMake = Math.floor(available / required);

            if (canMake <= 0) {
                outOfStock.push(item);
            } else if (canMake < 5) {
                lowStock.push(item);
            }

            if (canMake < maxCombos) {
                maxCombos = canMake;
                bottleneck = item;
            }
        });

        return {
            maxCombos: maxCombos === Infinity ? 0 : maxCombos,
            bottleneck,
            outOfStock,
            lowStock,
        };
    }, [comboItems]);

    if (isMobile) {
        return (
            <div className="space-y-4">
                <MobileBasicInfoSection
                    data={data}
                    setData={setData}
                    errors={errors}
                    photo1File={photo1File}
                    setPhoto1File={setPhoto1File}
                    existingPhoto1Url={existingPhoto1Url}
                    photo2File={photo2File}
                    setPhoto2File={setPhoto2File}
                    existingPhoto2Url={existingPhoto2Url}
                    mediaLibrary={mediaLibrary}
                    photo1MediaId={photo1MediaId}
                    setPhoto1MediaId={setPhoto1MediaId}
                    photo2MediaId={photo2MediaId}
                    setPhoto2MediaId={setPhoto2MediaId}
                />

                {!isCombo && !isVariable && <MobilePricingSection data={data} setData={setData} errors={errors} />}

                {isVariable && (
                    <VariantSection variants={variants} setVariants={setVariants} mobile />
                )}

                {isCombo && (
                    <ComboBuilder
                        items={comboItems}
                        setItems={setComboItems}
                        selectableProducts={selectableProducts}
                        comboPrice={parseFloat(data.price) || 0}
                        existingComboItems={data.existing_combo_items || []}
                        hideSummary={true}
                        mobile
                    />
                )}

                {isCombo && comboItemsWithSubtotals.length > 0 && (
                    <ComboSummary
                        items={comboItemsWithSubtotals}
                        comboPrice={parseFloat(data.price) || 0}
                        availability={comboAvailability}
                        mobile
                    />
                )}

                {isCombo && (
                    <ComboPricingCard
                        price={data.price}
                        onPriceChange={(val) => setData('price', val)}
                        estimatedCost={estimatedCost}
                        error={errors.price}
                        mobile
                    />
                )}

                <MobileInventorySection data={data} setData={setData} errors={errors} isEdit={isEdit} />

                <MobileMediaGallerySection
                    errors={errors}
                    existingGalleryImages={data.gallery_images || []}
                    galleryFiles={galleryFiles}
                    setGalleryFiles={setGalleryFiles}
                    removedGalleryImages={removedGalleryImages}
                    setRemovedGalleryImages={setRemovedGalleryImages}
                    onGalleryOrderChange={(orderedPaths) => setData('gallery_images', orderedPaths)}
                    mediaLibrary={mediaLibrary}
                />

                {!isCombo && (
                    <CollapseCard
                        title="Description"
                        subtitle={(data.description || '').length > 0 ? `${(data.description || '').length} characters` : 'No description added yet'}
                        isOpen={descOpen}
                        onToggle={() => setDescOpen(!descOpen)}
                    >
                        <MobileDescriptionSection data={data} setData={setData} errors={errors} mediaLibrary={mediaLibrary} />
                    </CollapseCard>
                )}

                <CollapseCard
                    title="Search Engine Listing"
                    subtitle={data.seo_title || data.seo_description || data.seo_keywords ? 'SEO data added' : 'No SEO data'}
                    isOpen={seoOpen}
                    onToggle={() => setSeoOpen(!seoOpen)}
                >
                    <MobileSEOSection
                    data={data}
                    setData={setData}
                    errors={errors}
                    seoImageFile={seoImageFile}
                    setSeoImageFile={setSeoImageFile}
                    removeSeoImage={removeSeoImage}
                    setRemoveSeoImage={setRemoveSeoImage}
                    existingSeoImageUrl={data.seo_image || null}
                />
                </CollapseCard>

                <MobileStatusVisibilitySection data={data} setData={setData} errors={errors} />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <BasicInfoSection
                data={data}
                setData={setData}
                errors={errors}
                photo1File={photo1File}
                setPhoto1File={setPhoto1File}
                existingPhoto1Url={existingPhoto1Url}
                photo2File={photo2File}
                setPhoto2File={setPhoto2File}
                existingPhoto2Url={existingPhoto2Url}
                mediaLibrary={mediaLibrary}
                photo1MediaId={photo1MediaId}
                setPhoto1MediaId={setPhoto1MediaId}
                photo2MediaId={photo2MediaId}
                setPhoto2MediaId={setPhoto2MediaId}
            />

            <InventorySection
                data={data}
                setData={setData}
                errors={errors}
                isEdit={isEdit}
            />

            {isVariable && (
                <VariantSection
                    variants={variants}
                    setVariants={setVariants}
                />
            )}

            {isCombo && (
                <ComboBuilder
                    items={comboItems}
                    setItems={setComboItems}
                    selectableProducts={selectableProducts}
                    comboPrice={parseFloat(data.price) || 0}
                    existingComboItems={data.existing_combo_items || []}
                    hideSummary={true}
                />
            )}

            {isCombo && comboItemsWithSubtotals.length > 0 && (
                <ComboSummary
                    items={comboItemsWithSubtotals}
                    comboPrice={parseFloat(data.price) || 0}
                    availability={comboAvailability}
                />
            )}

            {isCombo && (
                <ComboPricingCard
                    price={data.price}
                    onPriceChange={(val) => setData('price', val)}
                    estimatedCost={estimatedCost}
                    error={errors.price}
                />
            )}

            <MediaSection
                errors={errors}
                photo1File={photo1File}
                setPhoto1File={setPhoto1File}
                existingPhoto1Url={existingPhoto1Url}
                existingGalleryImages={data.gallery_images || []}
                galleryFiles={galleryFiles}
                setGalleryFiles={setGalleryFiles}
                removedGalleryImages={removedGalleryImages}
                setRemovedGalleryImages={setRemovedGalleryImages}
                onGalleryOrderChange={(orderedPaths) => setData('gallery_images', orderedPaths)}
                mediaLibrary={mediaLibrary}
            />

            {!isCombo && (
                <CollapseCard
                    title="Description"
                    subtitle={descCharCount > 0 ? `${descCharCount} characters` : 'No description added yet'}
                    isOpen={descOpen}
                    onToggle={() => setDescOpen(!descOpen)}
                >
                    <DescriptionSection
                        data={data}
                        setData={setData}
                        errors={errors}
                        mediaLibrary={mediaLibrary}
                    />
                </CollapseCard>
            )}

            <CollapseCard
                title="Search Engine Listing"
                subtitle={hasSeoData ? 'SEO data added' : 'No SEO data'}
                isOpen={seoOpen}
                onToggle={() => setSeoOpen(!seoOpen)}
            >
                <SEOSection
                    data={data}
                    setData={setData}
                    errors={errors}
                    seoImageFile={seoImageFile}
                    setSeoImageFile={setSeoImageFile}
                    removeSeoImage={removeSeoImage}
                    setRemoveSeoImage={setRemoveSeoImage}
                    existingSeoImageUrl={data.seo_image || null}
                />
            </CollapseCard>
        </div>
    );
}


