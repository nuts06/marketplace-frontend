import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Star,
  ShoppingCart,
  Heart,
  Minus,
  Plus,
  Truck,
  Shield,
  RotateCcw,
  Store,
  ChevronRight,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getProductById, getProducts } from "@/api/product.api";
import type { Product } from "@/api/product.api";
import { addToCart } from "@/api/cart.api";
import { useCart } from "@/context/CartContext";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const sizeClass = size === "sm" ? "size-3.5" : "size-5";
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizeClass} ${
            star <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "fill-muted text-muted"
          }`}
        />
      ))}
    </div>
  );
}

export default function ProductDetailPage() {
  const { refreshCart } = useCart();
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  // API state
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getProductById(id);
        setProduct(data);

        // Fetch related products (same category or just latest)
        try {
          const related = await getProducts({
            limit: 4,
            categoryId: data.category?.id,
            isActive: "true",
          });
          // Filter out current product
          setRelatedProducts(related.data.filter((p) => p.id !== id));
        } catch {
          // Not critical if related products fail
        }
      } catch {
        setError("Product not found or failed to load.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="size-8 animate-spin text-primary mb-3" />
        <p className="text-sm text-muted-foreground">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <p className="text-lg font-semibold mb-2">Product Not Found</p>
        <p className="text-sm text-muted-foreground mb-4">{error}</p>
        <Button asChild>
          <Link to="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  const inStock = product.stock === null || product.stock > 0;
  const maxQty = product.stock ?? 10;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
        <Link to="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <Link to="/products" className="hover:text-foreground transition-colors">
          Products
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground font-medium truncate max-w-[200px]">
          {product.name}
        </span>
      </nav>

      {/* Product Section */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Placeholder */}
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-muted flex items-center justify-center">
            <span className="text-7xl font-bold text-muted-foreground/20">
              {product.name.charAt(0)}
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-5">
          {/* Category */}
          <div className="flex items-center gap-2">
            {product.category && (
              <Badge variant="secondary" className="text-xs">
                {product.category.name}
              </Badge>
            )}
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Store className="size-3" />
              {product.createdBy.email}
            </span>
          </div>

          {/* Name */}
          <h1 className="text-2xl font-bold leading-tight lg:text-3xl">
            {product.name}
          </h1>

          {/* Rating placeholder */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <StarRating rating={0} size="md" />
              <span className="text-sm text-muted-foreground">No reviews yet</span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">
              {formatPrice(product.price)}
            </span>
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2">
            {inStock ? (
              <>
                <CheckCircle className="size-4 text-green-600" />
                <span className="text-sm text-green-600 font-medium">In Stock</span>
                {product.stock !== null && product.stock <= 10 && (
                  <span className="text-xs text-orange-600">
                    (Only {product.stock} left!)
                  </span>
                )}
              </>
            ) : (
              <Badge variant="destructive">Out of Stock</Badge>
            )}
          </div>

          {/* SKU */}
          <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>

          {/* Quantity + Add to Cart */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center border rounded-lg">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                <Minus className="size-3.5" />
              </Button>
              <span className="w-10 text-center text-sm font-semibold">
                {quantity}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={quantity >= maxQty}
              >
                <Plus className="size-3.5" />
              </Button>
            </div>

            <Button
              size="lg"
              className="flex-1 gap-2"
              disabled={!inStock || addingToCart}
              onClick={async () => {
                if (!product) return;
                setAddingToCart(true);
                try {
                  await addToCart(product.id, quantity);
                  await refreshCart();
                } catch {
                  // Could show error toast
                } finally {
                  setAddingToCart(false);
                }
              }}
            >
              {addingToCart ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <ShoppingCart className="size-4" />
                  Add to Cart
                </>
              )}
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => setIsWishlisted(!isWishlisted)}
            >
              <Heart
                className={`size-4 ${
                  isWishlisted ? "fill-red-500 text-red-500" : ""
                }`}
              />
            </Button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border p-4">
            <div className="flex flex-col items-center gap-1.5 text-center">
              <Truck className="size-5 text-primary" />
              <span className="text-xs font-medium">Free Delivery</span>
              <span className="text-[10px] text-muted-foreground">Above ₹499</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <Shield className="size-5 text-primary" />
              <span className="text-xs font-medium">Warranty</span>
              <span className="text-[10px] text-muted-foreground">1 Year</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <RotateCcw className="size-5 text-primary" />
              <span className="text-xs font-medium">Easy Returns</span>
              <span className="text-[10px] text-muted-foreground">7 Days</span>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div>
              <h3 className="text-sm font-semibold mb-2">Description</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {relatedProducts.map((rp) => (
              <Link key={rp.id} to={`/products/${rp.id}`}>
                <Card className="group cursor-pointer overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5">
                  <div className="relative aspect-square overflow-hidden bg-muted flex items-center justify-center">
                    <span className="text-3xl font-bold text-muted-foreground/20">
                      {rp.name.charAt(0)}
                    </span>
                  </div>
                  <CardContent className="p-3">
                    {rp.category && (
                      <p className="text-[10px] font-medium text-primary mb-1">
                        {rp.category.name}
                      </p>
                    )}
                    <h3 className="text-sm font-medium leading-tight line-clamp-2 mb-2">
                      {rp.name}
                    </h3>
                    <span className="text-sm font-bold">
                      {formatPrice(rp.price)}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
