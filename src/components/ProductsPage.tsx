import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Edit3,
  Heart,
  ImagePlus,
  Loader2,
  PenTool,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { BusinessProfile, Product } from '../types';
import { deleteUploadedProductImage, uploadProductImage } from '../lib/api';
import { TactileCardVisual } from './TactileVisuals';
import { TiltCard3D } from './Figma3D';

interface ProductsPageProps {
  businessProfile: BusinessProfile;
  products: Product[];
  onCreateProduct: (input: {
    name: string;
    price: string;
    category: string;
    description: string;
    imageUrl: string;
    featured: boolean;
  }) => Promise<void>;
  onUpdateProduct: (
    id: string,
    updates: Partial<{
      name: string;
      price: string;
      category: string;
      description: string;
      imageUrl: string;
      featured: boolean;
    }>
  ) => Promise<void>;
  onDeleteProduct: (product: Product) => Promise<void>;
  onPromoteProduct: (product: Product, target: 'studio' | 'offers') => void;
}

const DEFAULT_CATEGORIES = ['Featured', 'Bestsellers', 'New Arrivals', 'Combos', 'Seasonal'];

export function ProductsPage({
  businessProfile,
  products,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onPromoteProduct,
}: ProductsPageProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Featured');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [featured, setFeatured] = useState(false);
  const [newlyUploadedUrls, setNewlyUploadedUrls] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const profileProductSuggestions = businessProfile.productsServices
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 6);

  const dynamicCategories = Array.from(
    new Set(products.map((p) => p.category.trim()).filter(Boolean))
  );
  const filterTabs = ['All', 'Featured', ...dynamicCategories.filter((c) => c !== 'Featured')];

  const openCreateModal = (prefillName = '') => {
    setEditingProduct(null);
    setName(prefillName);
    setPrice('');
    setCategory(dynamicCategories[0] || 'Featured');
    setDescription('');
    setImageUrl('');
    setFeatured(products.length < 2);
    setNewlyUploadedUrls([]);
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setPrice(product.price);
    setCategory(product.category || 'Featured');
    setDescription(product.description);
    setImageUrl(product.imageUrl);
    setFeatured(product.featured);
    setNewlyUploadedUrls([]);
    setModalError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    newlyUploadedUrls.forEach((url) => {
      void deleteUploadedProductImage(url);
    });
    setNewlyUploadedUrls([]);
    setModalOpen(false);
    setEditingProduct(null);
    setModalError(null);
    setDragActive(false);
  };

  const handleFileSelected = async (file: File | null | undefined) => {
    if (!file) return;
    setUploadingPhoto(true);
    setModalError(null);
    try {
      const uploadedUrl = await uploadProductImage(file);
      if (imageUrl && newlyUploadedUrls.includes(imageUrl)) {
        void deleteUploadedProductImage(imageUrl);
      }
      setImageUrl(uploadedUrl);
      setNewlyUploadedUrls((prev) => [...prev.filter((u) => u !== imageUrl), uploadedUrl]);
      setBrokenImages((prev) => ({ ...prev, [uploadedUrl]: false }));
    } catch (err) {
      setModalError(
        err instanceof Error
          ? err.message
          : 'Could not upload this photo. Please try a JPG, PNG, or WebP image.'
      );
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemovePhoto = () => {
    if (imageUrl && newlyUploadedUrls.includes(imageUrl)) {
      void deleteUploadedProductImage(imageUrl);
      setNewlyUploadedUrls((prev) => prev.filter((u) => u !== imageUrl));
    }
    setImageUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setModalError('Please enter a product or service name.');
      return;
    }

    setSaving(true);
    setModalError(null);
    try {
      const cleanPayload = {
        name: name.trim(),
        price: price.trim(),
        category: category.trim() || 'Featured',
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        featured,
      };

      if (editingProduct) {
        const previousUrl = editingProduct.imageUrl;
        await onUpdateProduct(editingProduct.id, cleanPayload);
        if (previousUrl && previousUrl !== cleanPayload.imageUrl) {
          void deleteUploadedProductImage(previousUrl);
        }
      } else {
        await onCreateProduct(cleanPayload);
      }

      setNewlyUploadedUrls([]);
      setModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Could not save product. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setTogglingId(product.id);
    setPageError(null);
    try {
      await onUpdateProduct(product.id, { featured: !product.featured });
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Could not update favorite status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async (product: Product) => {
    setDeletingId(product.id);
    setPageError(null);
    try {
      await onDeleteProduct(product);
      setConfirmDeleteId(null);
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Could not remove product.');
    } finally {
      setDeletingId(null);
    }
  };

  const q = searchTerm.trim().toLowerCase();
  const visibleProducts = products.filter((p) => {
    const matchesFilter =
      selectedFilter === 'All' ||
      (selectedFilter === 'Featured' ? p.featured : p.category === selectedFilter);
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    return matchesFilter && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#C6E8A0]">
            {businessProfile.businessName} · Product Catalog
          </p>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl sm:text-4xl font-semibold text-white tracking-tight mt-0.5 leading-tight"
          >
            Products &amp; Photos
          </h1>
          <p className="text-xs sm:text-sm text-[#9EB3A7] mt-1">
            Upload real product photos from your phone or computer — automatically resized for crisp
            cards across Overview, Content Studio, and Offers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal()}
          className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-xs sm:text-sm font-bold hover:bg-[#b8df8e] figma-btn-lime-3d inline-flex items-center justify-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Product Photo
        </button>
      </div>

      {pageError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5]"
        >
          {pageError}
        </div>
      )}

      {/* Filter Tabs + Inline Search */}
      {products.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            aria-label="Filter products by category"
          >
            {filterTabs.map((tab) => {
              const active = selectedFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedFilter(tab)}
                  className={`relative min-h-[40px] px-4 py-2 rounded-2xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-white'
                      : 'bg-white/[0.04] text-[#DDEBE3] border border-white/[0.09] hover:border-[#C6E8A0]/35'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="productsFilterPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-[#145C45] border border-[#C6E8A0]/35 figma-btn-3d"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>

          <div className="relative sm:w-64 shrink-0">
            <Search className="w-4 h-4 text-[#7E978B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter products..."
              aria-label="Filter products"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl bg-[#091712] border border-white/15 text-xs text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Empty State or Tactile Product Card Grid */}
      {products.length === 0 ? (
        <section className="rounded-[26px] border border-white/[0.09] figma-surface-3d p-8 sm:p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#145C45]/50 border border-[#C6E8A0]/25 text-[#C6E8A0] mx-auto flex items-center justify-center mb-4">
            <Camera className="w-7 h-7" />
          </div>
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-2xl sm:text-3xl font-semibold text-white"
          >
            Add your first product photo
          </h2>
          <p className="text-xs sm:text-sm text-[#9EB3A7] max-w-md mx-auto mt-1.5 leading-relaxed">
            Upload photos of your dishes, drinks, items, or services straight from your device.
            They&apos;ll appear on your Overview cards and one-tap fill AI Content Studio &amp;
            Offers.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-xs sm:text-sm font-bold hover:bg-[#b8df8e] inline-flex items-center gap-2 figma-btn-lime-3d"
            >
              <Upload className="w-4 h-4" />
              Upload Product Photo
            </button>
          </div>

          {profileProductSuggestions.length > 0 && (
            <div className="mt-8 pt-6 border-t border-white/[0.08] max-w-lg mx-auto">
              <p className="text-[11px] font-semibold text-[#7E978B] mb-3">
                Quick-start from your business profile:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {profileProductSuggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => openCreateModal(item)}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 hover:border-[#C6E8A0]/40 hover:text-[#C6E8A0] text-xs font-semibold text-[#E6EFEA] transition-colors inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#C6E8A0]" />
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : visibleProducts.length === 0 ? (
        <div className="rounded-[24px] border border-white/[0.09] figma-surface-3d p-10 text-center">
          <p className="text-sm font-bold text-white">No matching products</p>
          <p className="text-xs text-[#9EB3A7] mt-1">
            Try clearing your filter or add a new item.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedFilter('All');
              setSearchTerm('');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#145C45]/55 border border-[#C6E8A0]/25 text-[#C6E8A0] text-xs font-semibold"
          >
            Show all products
          </button>
        </div>
      ) : (
        <section aria-label="Product photo catalog">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {visibleProducts.map((product) => {
              const hasValidImage = Boolean(product.imageUrl) && !brokenImages[product.id];
              const isConfirming = confirmDeleteId === product.id;

              return (
                <TiltCard3D
                  key={product.id}
                  maxTilt={6}
                  lift={-4}
                  glareOpacity={0.14}
                  className="group h-full rounded-[24px] p-4 border border-white/[0.09] hover:border-[#C6E8A0]/30 figma-surface-3d flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <button
                        type="button"
                        disabled={togglingId === product.id}
                        onClick={(e) => handleToggleFeatured(product, e)}
                        aria-label={
                          product.featured
                            ? `Unfeature ${product.name}`
                            : `Feature ${product.name}`
                        }
                        className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center hover:bg-white/[0.07] transition-colors"
                      >
                        <Heart
                          className={`w-4 h-4 transition-colors ${
                            product.featured
                              ? 'fill-[#F06464] text-[#F06464]'
                              : 'text-[#7E978B] hover:text-white'
                          }`}
                        />
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.name}`}
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-[#9EB3A7] hover:text-[#C6E8A0] hover:bg-white/[0.08] transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDeleteId(isConfirming ? null : product.id)
                          }
                          aria-label={`Remove ${product.name}`}
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-[#9EB3A7] hover:text-[#FCA5A5] hover:bg-[#2B1215] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="w-full aspect-[4/3] rounded-2xl bg-[#091712] border border-white/[0.06] overflow-hidden mb-3.5 relative group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6E8A0]"
                    >
                      {hasValidImage ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-3">
                          <TactileCardVisual type="offers" />
                          <span className="text-[11px] font-semibold text-[#C6E8A0]">
                            Tap to add photo
                          </span>
                        </div>
                      )}
                    </button>

                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-base font-bold text-white truncate">{product.name}</h2>
                      {product.price && (
                        <span className="text-sm font-extrabold font-mono tabular-nums text-[#C6E8A0] shrink-0">
                          {product.price}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-[#7E978B] mt-0.5 truncate">
                      {product.category}
                      {product.featured ? ' · Featured' : ''}
                    </p>
                    {product.description && (
                      <p className="text-xs text-[#9EB3A7] mt-2 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    )}
                  </div>

                  {isConfirming ? (
                    <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#FCA5A5]">
                        Delete item?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#9EB3A7] hover:bg-white/[0.07]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === product.id}
                          onClick={() => handleConfirmDelete(product)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#B91C1C] text-white text-[11px] font-semibold hover:opacity-90 disabled:opacity-60"
                        >
                          {deletingId === product.id ? 'Removing...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 pt-3 border-t border-white/[0.08] grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onPromoteProduct(product, 'studio')}
                        className="py-2 px-2.5 rounded-xl bg-[#145C45]/55 border border-[#C6E8A0]/25 text-[#C6E8A0] text-[11px] font-bold hover:bg-[#145C45]/80 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <PenTool className="w-3.5 h-3.5 shrink-0" />
                        Write Post
                      </button>
                      <button
                        type="button"
                        onClick={() => onPromoteProduct(product, 'offers')}
                        className="py-2 px-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-[#E6EFEA] text-[11px] font-bold hover:bg-white/[0.11] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <Tag className="w-3.5 h-3.5 shrink-0 text-[#C6E8A0]" />
                        Make Offer
                      </button>
                    </div>
                  )}
                </TiltCard3D>
              );
            })}
          </div>
        </section>
      )}

      {/* Add / Edit Product Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[4px] flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#0E2019] rounded-[26px] shadow-2xl border border-white/15 p-6 space-y-5 text-[#F4F7F5]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#145C45]/55 border border-[#C6E8A0]/25 text-[#C6E8A0] flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <h2
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="text-xl font-semibold text-white"
                    >
                      {editingProduct ? 'Edit Product' : 'Add Product & Photo'}
                    </h2>
                    <p className="text-[11px] text-[#9EB3A7]">
                      Photos are automatically optimized for fast loading
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close modal"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-[#9EB3A7] hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {modalError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5]"
                >
                  {modalError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <span className="block text-xs font-bold text-[#E6EFEA] mb-1.5">
                    Product Photo (JPG, PNG, or WebP)
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleFileSelected(e.target.files?.[0])}
                    className="hidden"
                  />

                  {imageUrl ? (
                    <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#091712]">
                      <img
                        src={imageUrl}
                        alt={name || 'Uploaded product preview'}
                        referrerPolicy="no-referrer"
                        className="w-full h-52 object-cover"
                      />
                      <div className="p-2.5 bg-[#0B1B15] border-t border-white/10 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={uploadingPhoto}
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-xl bg-[#145C45]/55 border border-[#C6E8A0]/25 text-[#C6E8A0] text-xs font-semibold hover:bg-[#145C45]/80 inline-flex items-center gap-1.5"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Replace Photo
                        </button>
                        <button
                          type="button"
                          disabled={uploadingPhoto}
                          onClick={handleRemovePhoto}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[#9EB3A7] hover:text-[#FCA5A5] hover:bg-[#2B1215]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => !uploadingPhoto && fileInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && !uploadingPhoto) {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragActive(false);
                        void handleFileSelected(e.dataTransfer.files?.[0]);
                      }}
                      className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                        dragActive
                          ? 'border-[#C6E8A0] bg-[#145C45]/30'
                          : 'border-white/15 bg-[#091712] hover:border-[#C6E8A0]/50'
                      }`}
                    >
                      {uploadingPhoto ? (
                        <div className="flex flex-col items-center gap-2 py-4">
                          <Loader2 className="w-6 h-6 animate-spin text-[#C6E8A0]" />
                          <span className="text-xs font-semibold text-[#C6E8A0]">
                            Resizing &amp; uploading photo...
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2 py-2">
                          <div className="w-11 h-11 rounded-2xl bg-[#145C45]/45 border border-[#C6E8A0]/25 text-[#C6E8A0] flex items-center justify-center">
                            <ImagePlus className="w-5 h-5" />
                          </div>
                          <div className="text-xs font-bold text-white">
                            Click to pick a photo or drag &amp; drop here
                          </div>
                          <div className="text-[11px] text-[#7E978B]">
                            Works with phone camera roll &amp; desktop photos · Auto-resized to 900px
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="prod-name"
                      className="block text-xs font-bold text-[#E6EFEA] mb-1.5"
                    >
                      Product Name *
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Iced Matcha Oat Latte"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-price"
                      className="block text-xs font-bold text-[#E6EFEA] mb-1.5"
                    >
                      Price
                    </label>
                    <input
                      id="prod-price"
                      type="text"
                      maxLength={40}
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g., $6.50"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm font-mono text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prod-cat"
                    className="block text-xs font-bold text-[#E6EFEA] mb-1.5"
                  >
                    Category
                  </label>
                  <input
                    id="prod-cat"
                    type="text"
                    maxLength={60}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g., Drinks, Pastries, Bestsellers"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {DEFAULT_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          category === cat
                            ? 'bg-[#145C45]/60 text-[#C6E8A0] border border-[#C6E8A0]/35'
                            : 'bg-white/[0.05] text-[#9EB3A7] hover:text-white border border-white/10'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prod-desc"
                    className="block text-xs font-bold text-[#E6EFEA] mb-1.5"
                  >
                    Short Description (helps AI write better posts)
                  </label>
                  <textarea
                    id="prod-desc"
                    rows={3}
                    maxLength={600}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ingredients, texture, limited availability, or why local customers love it..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#C6E8A0]"
                  />
                  <span className="text-xs font-semibold text-[#E6EFEA] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C6E8A0]" />
                    Highlight this product on my Overview cards
                  </span>
                </label>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="min-h-[44px] px-4 py-2 rounded-full border border-white/15 text-xs font-semibold text-[#9EB3A7] hover:bg-white/[0.07] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploadingPhoto}
                    className="min-h-[44px] px-5 py-2 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-xs font-bold hover:bg-[#b8df8e] disabled:opacity-60 inline-flex items-center gap-2 figma-btn-lime-3d"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : editingProduct ? (
                      'Save Changes'
                    ) : (
                      'Save Product'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
