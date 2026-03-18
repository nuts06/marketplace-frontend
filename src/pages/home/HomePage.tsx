import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Truck,
  Shield,
  Headphones,
  Loader2,
  FolderTree,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getProducts } from "@/api/product.api";
import { getCategoryTree } from "@/api/category.api";
import { addToCart } from "@/api/cart.api";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/api/product.api";
import type { Category } from "@/api/category.api";

const features = [
  {
    icon: Truck,
    title: "Free Delivery",
    description: "On orders above ₹499",
  },
  {
    icon: Shield,
    title: "Secure Payments",
    description: "100% protected transactions",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Dedicated customer service",
  },
  {
    icon: TrendingUp,
    title: "Best Prices",
    description: "Competitive marketplace rates",
  },
];

// Color palette for categories
const catColors = [
  "bg-blue-500/10 text-blue-600",
  "bg-pink-500/10 text-pink-600",
  "bg-purple-500/10 text-purple-600",
  "bg-orange-500/10 text-orange-600",
  "bg-green-500/10 text-green-600",
  "bg-yellow-500/10 text-yellow-600",
  "bg-red-500/10 text-red-600",
  "bg-teal-500/10 text-teal-600",
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function HomePage() {
  const { refreshCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);

  useEffect(() => {
    getProducts({ limit: 6, sortBy: "createdAt", sortType: "desc" })
      .then((res) => setProducts(res.data))
      .catch(() => {})
      .finally(() => setLoadingProducts(false));

    getCategoryTree()
      .then((data) => setCategories(data.slice(0, 6)))
      .catch(() => {})
      .finally(() => setLoadingCategories(false));
  }, []);

  const handleAddToCart = async (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    setAddingToCart(productId);
    try {
      await addToCart(productId);
      await refreshCart();
    } catch {
      // not logged in or error
    } finally {
      setAddingToCart(null);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-center justify-center gap-6 py-20 text-center lg:py-28">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Sparkles className="size-3.5" />
              New sellers joining every day
            </div>

            <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Discover Products from{" "}
              <span className="text-primary">Trusted Sellers</span>
            </h1>

            <p className="max-w-xl text-lg text-muted-foreground">
              Shop from thousands of verified sellers across India. Best prices,
              genuine products, and fast delivery to your doorstep.
            </p>

            <div className="flex gap-3">
              <Button size="lg" asChild>
                <Link to="/products">
                  Explore Products
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/seller/apply">Start Selling</Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="mt-8 flex gap-8 sm:gap-16">
              <div className="text-center">
                <p className="text-2xl font-bold sm:text-3xl">10K+</p>
                <p className="text-sm text-muted-foreground">Products</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold sm:text-3xl">500+</p>
                <p className="text-sm text-muted-foreground">Sellers</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold sm:text-3xl">50K+</p>
                <p className="text-sm text-muted-foreground">Happy Customers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Strip */}
      <section className="border-y bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{feature.title}</p>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Shop by Category</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Browse our top categories
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/products">
                View all <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </Button>
          </div>

          {loadingCategories ? (
            <div className="flex justify-center py-8">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          ) : categories.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No categories yet</p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
              {categories.map((cat, i) => (
                <Link key={cat.id} to={`/products?category=${cat.slug}`}>
                  <Card className="group cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5">
                    <CardContent className="flex flex-col items-center gap-3 py-6">
                      <div
                        className={`flex size-12 items-center justify-center rounded-xl ${catColors[i % catColors.length]} transition-transform group-hover:scale-110`}
                      >
                        <FolderTree className="size-6" />
                      </div>
                      <span className="text-sm font-medium">{cat.name}</span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="pb-12 lg:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Featured Products</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Handpicked deals just for you
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/products">
                View all <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </Button>
          </div>

          {loadingProducts ? (
            <div className="flex justify-center py-12">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <ShoppingCart className="size-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">No products yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {products.map((product) => (
                <Link key={product.id} to={`/products/${product.id}`}>
                  <Card className="group cursor-pointer overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5">
                    {/* Image placeholder */}
                    <div className="relative aspect-square overflow-hidden bg-muted flex items-center justify-center">
                      <span className="text-4xl font-bold text-muted-foreground/20">
                        {product.name.charAt(0)}
                      </span>
                    </div>

                    <CardContent className="p-3">
                      {/* Name */}
                      <h3 className="text-sm font-medium leading-tight line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                        {product.name}
                      </h3>

                      {/* Category */}
                      {product.category && (
                        <div className="flex items-center gap-1 mb-2">
                          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                            {product.category.name}
                          </span>
                        </div>
                      )}

                      {/* Price */}
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold">
                          {formatPrice(product.price)}
                        </span>
                      </div>

                      {/* Stock */}
                      {product.stock !== null && product.stock <= 5 && product.stock > 0 && (
                        <p className="text-[10px] text-orange-600 mt-1">Only {product.stock} left!</p>
                      )}

                      {/* Add to Cart */}
                      <Button
                        size="sm"
                        variant="secondary"
                        className="mt-3 w-full gap-1.5 text-xs"
                        onClick={(e) => handleAddToCart(e, product.id)}
                        disabled={addingToCart === product.id || product.stock === 0}
                      >
                        {addingToCart === product.id ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <ShoppingCart className="size-3" />
                        )}
                        {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <h2 className="text-3xl font-bold">Start Selling on Marketplace</h2>
            <p className="max-w-md text-primary-foreground/70">
              Join 500+ sellers and reach millions of customers. Easy setup, low
              commission, and dedicated support.
            </p>
            <Button
              size="lg"
              variant="secondary"
              asChild
            >
              <Link to="/seller/apply">
                Open Your Store
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
