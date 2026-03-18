import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Store,
  CheckCircle,
  XCircle,
  Clock,
  Ban,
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
import { getStores, updateStoreStatus } from "@/api/store.api";
import type { Store as StoreType } from "@/api/store.api";

type StoreStatus = "PENDING" | "ACTIVE" | "REJECTED" | "SUSPENDED";

const statusConfig: Record<StoreStatus, { label: string; icon: typeof Clock; color: string }> = {
  PENDING: { label: "Pending", icon: Clock, color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  ACTIVE: { label: "Active", icon: CheckCircle, color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  REJECTED: { label: "Rejected", icon: XCircle, color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  SUSPENDED: { label: "Suspended", icon: Ban, color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminStores() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [stores, setStores] = useState<StoreType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [rejectingStoreId, setRejectingStoreId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Fetch all statuses — admin can see all
      const [pending, active, rejected, suspended] = await Promise.all([
        getStores({ limit: 50, status: "PENDING" }),
        getStores({ limit: 50, status: "ACTIVE" }),
        getStores({ limit: 50, status: "REJECTED" }),
        getStores({ limit: 50, status: "SUSPENDED" }),
      ]);
      setStores([...pending.data, ...active.data, ...rejected.data, ...suspended.data]);
    } catch {
      setError("Failed to load stores.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const filtered = stores.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.owner?.email || "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleApprove = async (storeId: string) => {
    setUpdatingId(storeId);
    try {
      await updateStoreStatus(storeId, { status: "ACTIVE" });
      await fetchStores();
    } catch {
      alert("Failed to approve store.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReject = async (storeId: string) => {
    if (!rejectionReason.trim() || rejectionReason.length < 10) {
      alert("Rejection reason must be at least 10 characters.");
      return;
    }
    setUpdatingId(storeId);
    try {
      await updateStoreStatus(storeId, { status: "REJECTED", rejectionReason });
      setRejectingStoreId(null);
      setRejectionReason("");
      await fetchStores();
    } catch {
      alert("Failed to reject store.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSuspend = async (storeId: string) => {
    if (!confirm("Suspend this store? The seller will lose their SELLER role.")) return;
    setUpdatingId(storeId);
    try {
      await updateStoreStatus(storeId, { status: "SUSPENDED" });
      await fetchStores();
    } catch {
      alert("Failed to suspend store.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleActivate = async (storeId: string) => {
    setUpdatingId(storeId);
    try {
      await updateStoreStatus(storeId, { status: "ACTIVE" });
      await fetchStores();
    } catch {
      alert("Failed to activate store.");
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = stores.filter((s) => s.status === "PENDING").length;

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div>
        <h1 className="text-xl font-bold">Stores</h1>
        <p className="text-sm text-muted-foreground">
          {stores.length} total stores
          {pendingCount > 0 && (
            <Badge className="ml-2 bg-yellow-100 text-yellow-700 border-0 text-[10px]">{pendingCount} pending approval</Badge>
          )}
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search stores or owner email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px] h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
            <SelectItem value="SUSPENDED">Suspended</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-12">
          <Loader2 className="size-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-muted-foreground">Loading stores...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex flex-col items-center py-12 text-center">
          <p className="text-sm text-destructive mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={fetchStores}>Try Again</Button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center py-12 text-center">
          <Store className="size-10 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">No stores found</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((store) => {
            const config = statusConfig[store.status];
            const StatusIcon = config.icon;
            const isUpdating = updatingId === store.id;

            return (
              <Card key={store.id}>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Store className="size-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold">{store.name}</h3>
                          <Badge className={`gap-0.5 text-[10px] ${config.color} border-0`}>
                            <StatusIcon className="size-2.5" />
                            {config.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Owner: {store.owner?.email || "N/A"} &middot; {store.businessEmail}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Phone: {store.businessPhone} &middot; Applied: {formatDate(store.createdAt)}
                        </p>
                        {store.status === "ACTIVE" && (
                          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                            <span>{store._count?.products ?? 0} products</span>
                          </div>
                        )}
                        {store.rejectionReason && (
                          <p className="text-xs text-red-600 mt-1">Reason: {store.rejectionReason}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      {store.status === "PENDING" && (
                        <>
                          <Button
                            size="xs"
                            className="h-7 text-[11px] gap-1 bg-green-600 hover:bg-green-700"
                            onClick={() => handleApprove(store.id)}
                            disabled={isUpdating}
                          >
                            {isUpdating ? <Loader2 className="size-3 animate-spin" /> : <CheckCircle className="size-3" />}
                            Approve
                          </Button>
                          <Button
                            size="xs"
                            variant="destructive"
                            className="h-7 text-[11px] gap-1"
                            onClick={() => setRejectingStoreId(store.id)}
                            disabled={isUpdating}
                          >
                            <XCircle className="size-3" /> Reject
                          </Button>
                        </>
                      )}
                      {store.status === "ACTIVE" && (
                        <Button
                          size="xs"
                          variant="outline"
                          className="h-7 text-[11px] gap-1 text-destructive"
                          onClick={() => handleSuspend(store.id)}
                          disabled={isUpdating}
                        >
                          {isUpdating ? <Loader2 className="size-3 animate-spin" /> : <Ban className="size-3" />}
                          Suspend
                        </Button>
                      )}
                      {store.status === "SUSPENDED" && (
                        <Button
                          size="xs"
                          className="h-7 text-[11px] gap-1 bg-green-600 hover:bg-green-700"
                          onClick={() => handleActivate(store.id)}
                          disabled={isUpdating}
                        >
                          {isUpdating ? <Loader2 className="size-3 animate-spin" /> : <CheckCircle className="size-3" />}
                          Activate
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Rejection Reason Input */}
                  {rejectingStoreId === store.id && (
                    <div className="mt-3 p-3 rounded-lg border bg-muted/30 space-y-2">
                      <Label className="text-xs">Rejection Reason * (min 10 chars)</Label>
                      <Input
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Why is this store being rejected?"
                        className="h-9 text-xs"
                      />
                      <div className="flex gap-2 justify-end">
                        <Button size="xs" variant="outline" className="h-7 text-[11px]" onClick={() => { setRejectingStoreId(null); setRejectionReason(""); }}>
                          Cancel
                        </Button>
                        <Button
                          size="xs"
                          variant="destructive"
                          className="h-7 text-[11px]"
                          onClick={() => handleReject(store.id)}
                          disabled={isUpdating}
                        >
                          {isUpdating ? <Loader2 className="size-3 animate-spin mr-1" /> : null}
                          Confirm Reject
                        </Button>
                      </div>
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
