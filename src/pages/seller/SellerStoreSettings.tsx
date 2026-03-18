import { useState, useEffect, useCallback } from "react";
import { Store, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { getMyStore, updateStore } from "@/api/store.api";
import type { Store as StoreType } from "@/api/store.api";

export default function SellerStoreSettings() {
  const [store, setStore] = useState<StoreType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const fetchStore = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyStore();
      setStore(data);
      setForm({
        name: data.name,
        description: data.description || "",
      });
    } catch {
      setError("Failed to load store details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStore();
  }, [fetchStore]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    if (!store || !form.name) return;
    setIsSaving(true);
    setSaved(false);
    try {
      const updated = await updateStore(store.id, {
        name: form.name,
        description: form.description || undefined,
      });
      setStore(updated);
      setSaved(true);
    } catch {
      alert("Failed to save changes. Only active stores can be updated.");
    } finally {
      setIsSaving(false);
    }
  };

  const statusBadge: Record<string, string> = {
    ACTIVE: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    PENDING: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    REJECTED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    SUSPENDED: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="size-8 animate-spin text-primary mb-3" />
        <p className="text-sm text-muted-foreground">Loading store settings...</p>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-sm text-destructive mb-3">{error || "Store not found."}</p>
        <Button variant="outline" size="sm" onClick={fetchStore}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Store Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your store information</p>
        </div>
        <Badge className={`gap-1 border-0 ${statusBadge[store.status] || ""}`}>
          <Store className="size-3" />
          {store.status}
        </Badge>
      </div>

      {/* Rejection Reason */}
      {store.status === "REJECTED" && store.rejectionReason && (
        <div className="rounded-lg bg-red-50 dark:bg-red-950/30 p-3">
          <p className="text-sm text-red-600 font-medium">Rejection Reason:</p>
          <p className="text-sm text-red-600/80">{store.rejectionReason}</p>
        </div>
      )}

      {/* Store Logo */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold mb-3">Store Logo</h3>
          <div className="flex items-center gap-4">
            <div className="flex size-20 items-center justify-center rounded-xl border-2 border-dashed bg-muted/50">
              {store.logo ? (
                <img src={store.logo} alt={store.name} className="size-full rounded-xl object-cover" />
              ) : (
                <Store className="size-8 text-muted-foreground" />
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground">
                Store slug: <strong>{store.slug}</strong>
              </p>
              <p className="text-[10px] text-muted-foreground mt-1">
                Products: {store._count?.products ?? 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Store Info */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <h3 className="text-sm font-semibold">Store Information</h3>

          <div>
            <Label className="text-xs mb-1">Store Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="h-9 text-sm"
              disabled={store.status !== "ACTIVE"}
            />
          </div>

          <div>
            <Label className="text-xs mb-1">Description</Label>
            <textarea
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={4}
              maxLength={500}
              className="flex w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              placeholder="Tell customers about your store..."
              disabled={store.status !== "ACTIVE"}
            />
            <p className="text-[10px] text-muted-foreground mt-1">
              {form.description.length}/500 characters
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Business Details (read-only from application) */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <h3 className="text-sm font-semibold">Business Details</h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs mb-1">Business Email</Label>
              <Input
                value={store.businessEmail}
                className="h-9 text-sm"
                disabled
              />
            </div>
            <div>
              <Label className="text-xs mb-1">Business Phone</Label>
              <Input
                value={store.businessPhone}
                className="h-9 text-sm"
                disabled
              />
            </div>
          </div>

          <div>
            <Label className="text-xs mb-1">Business Address</Label>
            <textarea
              value={store.businessAddress}
              rows={2}
              className="flex w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              disabled
            />
          </div>

          <p className="text-[10px] text-muted-foreground">
            Business details are set during application. Contact support to update.
          </p>
        </CardContent>
      </Card>

      {/* Save */}
      {store.status === "ACTIVE" && (
        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="text-sm text-green-600 font-medium">Changes saved successfully!</span>
          )}
          <Button onClick={handleSave} disabled={isSaving} className="gap-1.5">
            {isSaving ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="size-3.5" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
