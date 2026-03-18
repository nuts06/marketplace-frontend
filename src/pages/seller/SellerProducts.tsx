import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  Package,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/api/product.api";
import type { Product } from "@/api/product.api";
import { getCategories } from "@/api/category.api";
import type { Category } from "@/api/category.api";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
}

export default function SellerProducts() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  // API state
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    sku: "",
    description: "",
    categoryId: "",
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        getProducts({ limit: 50, sortBy: "createdAt", sortType: "desc" }),
        getCategories({ limit: 100, sortBy: "name", sortType: "asc" }),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch {
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Client-side filtering
  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && p.isActive && (p.stock === null || p.stock > 0)) ||
      (statusFilter === "OUT_OF_STOCK" && p.stock === 0) ||
      (statusFilter === "INACTIVE" && !p.isActive);
    return matchSearch && matchStatus;
  });

  const handleFormChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!form.name || !form.price || !form.sku) return;
    setSaving(true);

    try {
      if (editingProduct) {
        // Update existing product
        await updateProduct(editingProduct.id, {
          name: form.name,
          price: Number(form.price),
          stock: form.stock ? Number(form.stock) : undefined,
          description: form.description || undefined,
          categoryId: form.categoryId || undefined,
        });
      } else {
        // Create new product
        await createProduct({
          name: form.name,
          price: Number(form.price),
          stock: form.stock ? Number(form.stock) : undefined,
          sku: form.sku,
          description: form.description || undefined,
          categoryId: form.categoryId || undefined,
        });
      }

      setShowForm(false);
      setEditingProduct(null);
      setForm({ name: "", price: "", stock: "", sku: "", description: "", categoryId: "" });
      await fetchProducts(); // Refresh list
    } catch {
      // Error handling — could show toast
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      price: product.price.toString(),
      stock: product.stock?.toString() || "",
      sku: product.sku,
      description: product.description || "",
      categoryId: product.category?.id || "",
    });
    setShowForm(true);
  };

  const handleDelete = async (productId: string) => {
    setDeleting(productId);
    try {
      await deleteProduct(productId);
      await fetchProducts(); // Refresh list
    } catch {
      // Error handling
    } finally {
      setDeleting(null);
    }
  };

  const getStatusBadge = (product: Product) => {
    if (!product.isActive)
      return { label: "Inactive", color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" };
    if (product.stock === 0)
      return { label: "Out of Stock", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" };
    return { label: "Active", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" };
  };

  return (
    <div className="p-4 sm:p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">{products.length} total products</p>
        </div>
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => {
            setEditingProduct(null);
            setForm({ name: "", price: "", stock: "", sku: "", description: "", categoryId: "" });
            setShowForm(true);
          }}
        >
          <Plus className="size-3.5" />
          Add Product
        </Button>
      </div>

      {/* Add/Edit Product Form */}
      {showForm && (
        <Card className="border-primary">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-4">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label className="text-xs mb-1">Product Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => handleFormChange("name", e.target.value)}
                  placeholder="Enter product name"
                  className="h-9 text-xs"
                />
              </div>
              {!editingProduct && (
                <div>
                  <Label className="text-xs mb-1">SKU *</Label>
                  <Input
                    value={form.sku}
                    onChange={(e) => handleFormChange("sku", e.target.value)}
                    placeholder="PROD-001"
                    className="h-9 text-xs"
                  />
                </div>
              )}
              <div>
                <Label className="text-xs mb-1">Price (INR) *</Label>
                <Input
                  type="number"
                  value={form.price}
                  onChange={(e) => handleFormChange("price", e.target.value)}
                  placeholder="2999"
                  className="h-9 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs mb-1">Stock</Label>
                <Input
                  type="number"
                  value={form.stock}
                  onChange={(e) => handleFormChange("stock", e.target.value)}
                  placeholder="10"
                  className="h-9 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs mb-1">Category</Label>
                <Select value={form.categoryId || "none"} onValueChange={(v) => setForm((prev) => ({ ...prev, categoryId: v === "none" ? "" : v }))}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Category</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className={editingProduct ? "" : "sm:col-span-2"}>
                <Label className="text-xs mb-1">Description</Label>
                <Input
                  value={form.description}
                  onChange={(e) => handleFormChange("description", e.target.value)}
                  placeholder="Short description"
                  className="h-9 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={() => { setShowForm(false); setEditingProduct(null); }}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="size-3 animate-spin mr-1" />
                    Saving...
                  </>
                ) : (
                  editingProduct ? "Update Product" : "Add Product"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search + Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px] h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
            <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-12">
          <Loader2 className="size-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-muted-foreground">Loading products...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex flex-col items-center py-12 text-center">
          <p className="text-sm text-destructive mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={fetchProducts}>Try Again</Button>
        </div>
      )}

      {/* Products Table */}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center py-12 text-center">
          <Package className="size-10 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">No products found</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <Card>
          <CardContent className="p-0">
            {/* Table Header */}
            <div className="hidden sm:grid grid-cols-[1fr_100px_80px_100px_100px_60px] gap-3 items-center px-4 py-2.5 border-b bg-muted/30 text-xs font-semibold text-muted-foreground">
              <span>Product</span>
              <span>Price</span>
              <span>Stock</span>
              <span>SKU</span>
              <span>Status</span>
              <span></span>
            </div>

            {/* Table Rows */}
            <div className="divide-y">
              {filtered.map((product) => {
                const badge = getStatusBadge(product);
                const stockNum = product.stock ?? 0;
                return (
                  <div key={product.id} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_100px_80px_100px_100px_60px] gap-3 items-center px-4 py-3 hover:bg-muted/20 transition-colors">
                    {/* Product */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-muted flex items-center justify-center">
                        <span className="text-sm font-bold text-muted-foreground/40">
                          {product.name.charAt(0)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <p className="text-[10px] text-muted-foreground sm:hidden">
                          {formatPrice(product.price)} | Stock: {stockNum}
                        </p>
                      </div>
                    </div>

                    {/* Mobile Badge */}
                    <div className="flex gap-1 sm:hidden">
                      <Badge className={`text-[10px] ${badge.color} border-0`}>{badge.label}</Badge>
                    </div>

                    {/* Desktop Columns */}
                    <span className="hidden sm:block text-sm font-semibold">{formatPrice(product.price)}</span>
                    <span className={`hidden sm:block text-sm ${stockNum <= 5 && stockNum > 0 ? "text-orange-600 font-semibold" : stockNum === 0 ? "text-red-600 font-semibold" : ""}`}>
                      {stockNum}
                      {stockNum <= 5 && stockNum > 0 && <span className="text-[10px]"> low</span>}
                    </span>
                    <span className="hidden sm:block text-xs text-muted-foreground truncate">{product.sku}</span>
                    <Badge className={`hidden sm:inline-flex text-[10px] ${badge.color} border-0`}>
                      {badge.label}
                    </Badge>

                    {/* Actions */}
                    <div className="hidden sm:flex gap-1">
                      <Button variant="ghost" size="icon-xs" title="View">
                        <Eye className="size-3" />
                      </Button>
                      <Button variant="ghost" size="icon-xs" title="Edit" onClick={() => handleEdit(product)}>
                        <Pencil className="size-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        className="text-destructive hover:text-destructive"
                        title="Delete"
                        onClick={() => handleDelete(product.id)}
                        disabled={deleting === product.id}
                      >
                        {deleting === product.id ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <Trash2 className="size-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
