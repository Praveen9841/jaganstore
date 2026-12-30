export function formatCategory(cat) {
  if (!cat) return null;
  return {
    _id: cat._id,
    name: cat.name,
    slug: cat.slug,
    tagline: cat.tagline || '',
    description: cat.description,
    image: cat.image,
    isActive: cat.isActive,
  };
}

export function formatProduct(product) {
  if (!product) return null;
  const specs =
    product.specifications instanceof Map
      ? Object.fromEntries(product.specifications.entries())
      : product.specifications || {};

  const stockQty = typeof product.stockQuantity === 'number' ? product.stockQuantity : 0;
  const availabilityStatus =
    stockQty <= 0 ? 'Out of Stock' : stockQty <= 5 ? 'Limited Stock' : 'In Stock';

  return {
    _id: product._id,
    id: product.sku || product._id.toString(),
    sku: product.sku,
    name: product.name,
    slug: product.slug,
    brand: product.brand,
    category: product.categoryName,
    categorySlug: product.categorySlug,
    categoryId: product.category?._id || product.category,
    image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : '',
    images: product.images || [],
    price: product.price,
    discountPercentage: product.discountPercentage || 0,
    discountPrice: product.discountPrice ?? product.price,
    shortDescription: product.shortDescription,
    description: product.description || product.shortDescription,
    specifications: specs,
    stockQuantity: stockQty,
    availabilityStatus,
    inStock: stockQty > 0,
    isFeatured: Boolean(product.isFeatured),
    isBestSeller: Boolean(product.isBestSeller),
    isNewArrival: Boolean(product.isNewArrival),
    isActive: Boolean(product.isActive),
    rating: product.rating ?? 4.8,
    popularity: product.popularity ?? 80,
    releaseDate: product.releaseDate,
  };
}
