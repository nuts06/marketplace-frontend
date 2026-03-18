import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Star,
  ShoppingCart,
  Grid3X3,
  LayoutList,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getProducts } from "@/api/product.api";
import type { Product } from "@/api/product.api";
import { addToCart } from "@/api/cart.api";
import { useCart } from "@/context/CartContext";
import { getCategories } from "@/api/category.api";
import type { Category } from "@/api/category.api";

const priceRanges = [
  { label: "All Prices", min: 0, max: Infinity },
  { label: "Under ₹500", min: 0, max: 500 },
  { label: "₹500 - ₹2,000", min: 500, max: 2000 },
  { label: "₹2,000 - ₹10,000", min: 2000, max: 10000 },
  { label: "₹10,000 - ₹50,000", min: 10000, max: 50000 },
  { label: "Above ₹50,000", min: 50000, max: Infinity },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function ProductsPage() {
  const { refreshCart } = useCart();
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedPriceRange, setSelectedPriceRange] = useState(0);
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [addingToCart, setAddingToCart] = useState<string | null>(null);

  // API state
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Map frontend sortBy to backend sortBy + sortType
  const getSortParams = () => {
    switch (sortBy) {
      case "price-low":
        return { sortBy: "price", sortType: "asc" as const };
      case "price-high":
        return { sortBy: "price", sortType: "desc" as const };
      case "newest":
      default:
        return { sortBy: "createdAt", sortType: "desc" as const };
    }
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { sortBy: sort, sortType } = getSortParams();
      const query: Record<string, unknown> = {
        page: currentPage,
        limit: itemsPerPage,
        sortBy: sort,
        sortType,
      };
      if (selectedCategoryId) {
        query.categoryId = selectedCategoryId;
      }
      const res = await getProducts(query as Parameters<typeof getProducts>[0]);
      setProducts(res.data);
      setTotalCount(res.meta.totalCount);
      setTotalPages(res.meta.totalPages);
    } catch {
      setError("Failed to load products. Please try again.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, sortBy, selectedCategoryId]);

  // Fetch categories once
  useEffect(() => {
    getCategories({ limit: 50, sortBy: "name", sortType: "asc" }).then((res) => {
      setCategories(res.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Client-side filtering (search + price range — category is handled by backend)
  const filtered = products.filter((p) => {
    const matchSearch = search === "" || p.name.toLowerCase().includes(search.toLowerCase());
    const range = priceRanges[selectedPriceRange];
    const matchPrice = p.price >= range.min && p.price <= range.max;
    return matchSearch && matchPrice;
  });

  const selectedCategoryName = categories.find((c) => c.id === selectedCategoryId)?.name;
  const activeFilters = [
    ...(selectedCategoryId ? [selectedCategoryName || "Category"] : []),
    ...(selectedPriceRange !== 0 ? [priceRanges[selectedPriceRange].label] : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">All Products</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {loading ? "Loading..." : `Showing ${totalCount} products`}
        </p>
      </div>

      {/* Search + Sort + View Toggle */}
      <div className="flex flex-col gap-3 mb-6 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="sm:hidden gap-1.5"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="size-3.5" />
            Filters
          </Button>

          <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setCurrentPage(1); }}>
            <SelectTrigger className="w-[160px] h-8 text-xs">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>

          <div className="hidden sm:flex items-center border rounded-lg">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="icon-xs"
              onClick={() => setViewMode("grid")}
            >
              <Grid3X3 className="size-3.5" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon-xs"
              onClick={() => setViewMode("list")}
            >
              <LayoutList className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside
          className={`${
            showFilters ? "block" : "hidden"
          } sm:block w-full sm:w-56 shrink-0`}
        >
          <div className="sticky top-20 space-y-6">
            <div>
              <h3 className="text-sm font-semibold mb-3">Categories</h3>
              <div className="space-y-1">
                <button
                  onClick={() => {
                    setSelectedCategoryId("");
                    setCurrentPage(1);
                  }}
                  className={`flex w-full items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                    !selectedCategoryId
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      setCurrentPage(1);
                    }}
                    className={`flex w-full items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                      selectedCategoryId === cat.id
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3">Price Range</h3>
              <div className="space-y-1">
                {priceRanges.map((range, i) => (
                  <button
                    key={range.label}
                    onClick={() => {
                      setSelectedPriceRange(i);
                      setCurrentPage(1);
                    }}
                    className={`flex w-full items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                      selectedPriceRange === i
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Products Area */}
        <div className="flex-1 min-w-0">
          {/* Active Filters */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-xs text-muted-foreground">Active filters:</span>
              {activeFilters.map((filter) => (
                <Badge key={filter} variant="secondary" className="gap-1 text-xs">
                  {filter}
                  <X
                    className="size-3 cursor-pointer"
                    onClick={() => {
                      if (filter === selectedCategoryName) setSelectedCategoryId("");
                      else setSelectedPriceRange(0);
                      setCurrentPage(1);
                    }}
                  />
                </Badge>
              ))}
              <button
                onClick={() => {
                  setSelectedCategoryId("");
                  setSelectedPriceRange(0);
                  setSearch("");
                  setCurrentPage(1);
                }}
                className="text-xs text-primary hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="size-8 animate-spin text-primary mb-3" />
              <p className="text-sm text-muted-foreground">Loading products...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-sm text-destructive mb-3">{error}</p>
              <Button variant="outline" size="sm" onClick={fetchProducts}>
                Try Again
              </Button>
            </div>
          )}

          {/* No Results */}
          {!loading && !error && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Search className="size-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold">No products found</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Try adjusting your search or filters
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSelectedCategoryId("");
                  setSelectedPriceRange(0);
                  setSearch("");
                  setCurrentPage(1);
                }}
              >
                Clear filters
              </Button>
            </div>
          )}

          {/* Grid View */}
          {!loading && !error && viewMode === "grid" && filtered.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {filtered.map((product) => {
                const inStock = product.stock === null || product.stock > 0;
                return (
                  <Link key={product.id} to={`/products/${product.id}`}>
                    <Card className="group cursor-pointer overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5 h-full">
                      <div className="relative aspect-square overflow-hidden bg-muted flex items-center justify-center">
                        <span className="text-3xl font-bold text-muted-foreground/20">
                          {product.name.charAt(0)}
                        </span>
                        {!inStock && (
                          <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                            <Badge variant="secondary">Out of Stock</Badge>
                          </div>
                        )}
                      </div>
                      <CardContent className="p-3">
                        {product.category && (
                          <p className="text-[10px] font-medium text-primary mb-1">
                            {product.category.name}
                          </p>
                        )}
                        <h3 className="text-sm font-medium leading-tight line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-1 mb-2">
                          <div className="flex items-center gap-0.5 rounded bg-muted px-1.5 py-0.5">
                            <Star className="size-3 fill-amber-400 text-amber-400" />
                            <span className="text-[11px] font-semibold">N/A</span>
                          </div>
                          {product.stock !== null && (
                            <span className="text-[10px] text-muted-foreground">
                              Stock: {product.stock}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold">
                            {formatPrice(product.price)}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="mt-3 w-full gap-1.5 text-xs"
                          disabled={!inStock || addingToCart === product.id}
                          onClick={(e) => {
                            e.preventDefault();
                            setAddingToCart(product.id);
                            addToCart(product.id).then(() => refreshCart()).finally(() => setAddingToCart(null));
                          }}
                        >
                          <ShoppingCart className="size-3" />
                          {inStock ? "Add to Cart" : "Out of Stock"}
                        </Button>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}

          {/* List View */}
          {!loading && !error && viewMode === "list" && filtered.length > 0 && (
            <div className="space-y-3">
              {filtered.map((product) => {
                const inStock = product.stock === null || product.stock > 0;
                return (
                  <Link key={product.id} to={`/products/${product.id}`}>
                    <Card className="group cursor-pointer overflow-hidden transition-all hover:shadow-md">
                      <div className="flex gap-4 p-4">
                        <div className="relative size-28 shrink-0 overflow-hidden rounded-lg bg-muted flex items-center justify-center sm:size-36">
                          <span className="text-4xl font-bold text-muted-foreground/20">
                            {product.name.charAt(0)}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col justify-between min-w-0">
                          <div>
                            {product.category && (
                              <p className="text-[11px] font-medium text-primary mb-0.5">
                                {product.category.name}
                              </p>
                            )}
                            <h3 className="text-sm font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors sm:text-base">
                              {product.name}
                            </h3>
                            <div className="flex items-center gap-1.5 mt-1.5">
                              <div className="flex items-center gap-0.5 rounded bg-muted px-1.5 py-0.5">
                                <Star className="size-3 fill-amber-400 text-amber-400" />
                                <span className="text-[11px] font-semibold">N/A</span>
                              </div>
                              <Badge variant={inStock ? "secondary" : "destructive"} className="text-[10px]">
                                {inStock ? `In Stock${product.stock !== null ? ` (${product.stock})` : ""}` : "Out of Stock"}
                              </Badge>
                            </div>
                            {product.description && (
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                                {product.description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-end justify-between mt-2">
                            <span className="text-lg font-bold">
                              {formatPrice(product.price)}
                            </span>
                            <Button
                              size="sm"
                              className="gap-1.5 text-xs"
                              disabled={!inStock || addingToCart === product.id}
                              onClick={(e) => {
                                e.preventDefault();
                                // TODO: Add to cart API call
                              }}
                            >
                              <ShoppingCart className="size-3.5" />
                              Add to Cart
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button
                variant="outline"
                size="icon-sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                  className="size-8 p-0"
                >
                  {page}
                </Button>
              ))}

              <Button
                variant="outline"
                size="icon-sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
