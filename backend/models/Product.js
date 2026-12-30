import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [150, 'Product name cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required'],
    },
    categoryName: {
      type: String,
      required: true,
      trim: true,
    },
    categorySlug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price in INR is required'],
      min: [0, 'Price cannot be negative'],
    },
    discountPercentage: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative'],
      max: [95, 'Discount cannot exceed 95%'],
    },
    discountPrice: {
      type: Number,
      min: [0, 'Discount price cannot be negative'],
    },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one product image is required',
      },
    },
    specifications: {
      type: Map,
      of: String,
      default: {},
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock quantity cannot be negative'],
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    popularity: {
      type: Number,
      default: 80,
      min: 0,
    },
    releaseDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('inStock').get(function () {
  return this.stockQuantity > 0;
});

productSchema.virtual('availabilityStatus').get(function () {
  if (this.stockQuantity <= 0) return 'Out of Stock';
  if (this.stockQuantity <= 5) return 'Limited Stock';
  return 'In Stock';
});

productSchema.virtual('image').get(function () {
  return Array.isArray(this.images) && this.images.length > 0 ? this.images[0] : '';
});

productSchema.pre('save', function (next) {
  if (this.discountPercentage > 0) {
    this.discountPrice = Math.round(this.price * (1 - this.discountPercentage / 100));
  } else if (this.discountPrice === undefined || this.discountPrice === null) {
    this.discountPrice = this.price;
  }
  if (!this.description) {
    this.description = this.shortDescription;
  }
  next();
});

productSchema.index({ name: 'text', brand: 'text', shortDescription: 'text' });
productSchema.index({ isActive: 1, categorySlug: 1, price: 1 });
productSchema.index({ isActive: 1, isFeatured: 1, popularity: -1 });
productSchema.index({ stockQuantity: 1 });

const Product = mongoose.model('Product', productSchema);
export default Product;
