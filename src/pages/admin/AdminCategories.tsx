import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  FolderTree,
  ChevronRight,
  X,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/api/category.api";
import type { Category } from "@/api/category.api";

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", description: "", parentId: "" });

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getCategories({ limit: 100, sortBy: "name", sortType: "asc" });
      setCategories(res.data);
    } catch {
      setError("Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const parentCategories = categories.filter((c) => c.parentId === null);
  const getChildren = (parentId: string) => categories.filter((c) => c.parentId === parentId);

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        await updateCategory(editingId, {
          name: form.name,
          description: form.description || undefined,
          parentId: form.parentId || null,
        });
      } else {
        await createCategory({
          name: form.name,
          description: form.description || undefined,
          parentId: form.parentId || null,
        });
      }
      setShowForm(false);
      setEditingId(null);
      setForm({ name: "", description: "", parentId: "" });
      await fetchCategories();
    } catch {
      alert(editingId ? "Failed to update category." : "Failed to create category.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, description: cat.description || "", parentId: cat.parentId || "" });
    setShowForm(true);
  };

  const handleDelete = async (catId: string) => {
    if (!confirm("Delete this category? Categories with children or products cannot be deleted.")) return;
    setDeletingId(catId);
    try {
      await deleteCategory(catId);
      await fetchCategories();
    } catch {
      alert("Failed to delete. Category may have children or products.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Categories</h1>
          <p className="text-sm text-muted-foreground">{categories.length} categories</p>
        </div>
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => {
            setEditingId(null);
            setForm({ name: "", description: "", parentId: "" });
            setShowForm(true);
          }}
        >
          <Plus className="size-3.5" />
          Add Category
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <Card className="border-primary">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">
                {editingId ? "Edit Category" : "Add New Category"}
              </h3>
              <Button variant="ghost" size="icon-xs" onClick={() => { setShowForm(false); setEditingId(null); }}>
                <X className="size-3.5" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label className="text-xs mb-1">Category Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Electronics, Fashion"
                  className="h-9 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs mb-1">Parent Category (optional)</Label>
                <Select value={form.parentId || "none"} onValueChange={(v) => setForm((prev) => ({ ...prev, parentId: v === "none" ? "" : v }))}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="None (top-level)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (top-level)</SelectItem>
                    {parentCategories
                      .filter((c) => c.id !== editingId)
                      .map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label className="text-xs mb-1">Description</Label>
                <Input
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Short description (optional)"
                  className="h-9 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-3">
              <Button variant="outline" size="sm" onClick={() => { setShowForm(false); setEditingId(null); }}>Cancel</Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? <><Loader2 className="size-3 animate-spin mr-1" /> Saving...</> : editingId ? "Update" : "Add"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-12">
          <Loader2 className="size-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-muted-foreground">Loading categories...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex flex-col items-center py-12 text-center">
          <p className="text-sm text-destructive mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={fetchCategories}>Try Again</Button>
        </div>
      )}

      {/* Category Tree */}
      {!loading && !error && (
        <div className="space-y-2">
          {parentCategories.length === 0 && (
            <div className="flex flex-col items-center py-12 text-center">
              <FolderTree className="size-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">No categories yet</p>
            </div>
          )}

          {parentCategories.map((parent) => {
            const children = getChildren(parent.id);

            return (
              <Card key={parent.id}>
                <CardContent className="p-0">
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                      <FolderTree className="size-4 text-primary" />
                      <span className="text-sm font-semibold">{parent.name}</span>
                      <Badge variant="secondary" className="text-[10px]">{parent.slug}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {parent._count?.products ?? 0} products
                      </span>
                      {!parent.isActive && (
                        <Badge className="text-[9px] bg-gray-100 text-gray-600 border-0">Inactive</Badge>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon-xs" onClick={() => handleEdit(parent)}>
                        <Pencil className="size-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(parent.id)}
                        disabled={deletingId === parent.id}
                      >
                        {deletingId === parent.id ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
                      </Button>
                    </div>
                  </div>

                  {children.length > 0 && (
                    <div className="border-t">
                      {children.map((child) => (
                        <div key={child.id} className="flex items-center justify-between px-4 py-2.5 pl-10 hover:bg-muted/20 transition-colors">
                          <div className="flex items-center gap-2">
                            <ChevronRight className="size-3 text-muted-foreground" />
                            <span className="text-sm">{child.name}</span>
                            <Badge variant="secondary" className="text-[10px]">{child.slug}</Badge>
                            <span className="text-xs text-muted-foreground">
                              {child._count?.products ?? 0} products
                            </span>
                            {!child.isActive && (
                              <Badge className="text-[9px] bg-gray-100 text-gray-600 border-0">Inactive</Badge>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon-xs" onClick={() => handleEdit(child)}>
                              <Pencil className="size-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDelete(child.id)}
                              disabled={deletingId === child.id}
                            >
                              {deletingId === child.id ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
