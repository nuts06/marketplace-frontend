import { useState, useEffect, useCallback } from "react";
import { Search, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getUsers, updateUserRoles } from "@/api/user.api";
import type { User as UserType } from "@/api/user.api";

const roleColors: Record<string, string> = {
  USER: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  SELLER: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  ADMIN: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  MANAGER: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getUsers({ limit: 100, sortBy: "createdAt", sortType: "desc" });
      setUsers(res.data);
    } catch {
      setError("Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filtered = users.filter((u) => {
    const matchSearch = u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "ALL" || u.roles.includes(roleFilter);
    return matchSearch && matchRole;
  });

  const handleToggleRole = async (userId: string, currentRoles: string[], role: string) => {
    setUpdatingId(userId);
    try {
      const hasRole = currentRoles.includes(role);
      const newRoles = hasRole
        ? currentRoles.filter((r) => r !== role)
        : [...currentRoles, role];
      // Always keep USER role
      if (!newRoles.includes("USER")) newRoles.push("USER");
      const updated = await updateUserRoles(userId, newRoles);
      setUsers((prev) => prev.map((u) => u.id === userId ? updated : u));
    } catch {
      alert("Failed to update user roles.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div>
        <h1 className="text-xl font-bold">Users</h1>
        <p className="text-sm text-muted-foreground">{users.length} registered users</p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search by email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-[130px] h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Roles</SelectItem>
            <SelectItem value="USER">Users</SelectItem>
            <SelectItem value="SELLER">Sellers</SelectItem>
            <SelectItem value="ADMIN">Admins</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-12">
          <Loader2 className="size-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-muted-foreground">Loading users...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex flex-col items-center py-12 text-center">
          <p className="text-sm text-destructive mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={fetchUsers}>Try Again</Button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center py-12 text-center">
          <Users className="size-10 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">No users found</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <div className="hidden sm:grid grid-cols-[1fr_140px_100px_120px] gap-3 items-center px-4 py-2.5 border-b bg-muted/30 text-xs font-semibold text-muted-foreground">
              <span>User</span>
              <span>Roles</span>
              <span>Joined</span>
              <span>Actions</span>
            </div>
            <div className="divide-y">
              {filtered.map((user) => {
                const isUpdating = updatingId === user.id;
                const isAdmin = user.roles.includes("ADMIN");
                const isSeller = user.roles.includes("SELLER");

                return (
                  <div key={user.id} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_140px_100px_120px] gap-3 items-center px-4 py-3 hover:bg-muted/20 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {user.email.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{user.email}</p>
                        <p className="text-[10px] text-muted-foreground">{user.id.slice(0, 8)}...</p>
                      </div>
                    </div>

                    {/* Mobile roles */}
                    <div className="flex gap-1 sm:hidden">
                      {user.roles.map((role) => (
                        <Badge key={role} className={`text-[9px] ${roleColors[role] || ""} border-0`}>{role}</Badge>
                      ))}
                    </div>

                    {/* Desktop columns */}
                    <div className="hidden sm:flex gap-1 flex-wrap">
                      {user.roles.map((role) => (
                        <Badge key={role} className={`text-[9px] ${roleColors[role] || ""} border-0`}>{role}</Badge>
                      ))}
                    </div>
                    <span className="hidden sm:block text-xs text-muted-foreground">{formatDate(user.createdAt)}</span>
                    <div className="hidden sm:flex gap-1">
                      {!isAdmin && (
                        <Button
                          size="xs"
                          variant={isSeller ? "outline" : "default"}
                          className="h-7 text-[11px]"
                          onClick={() => handleToggleRole(user.id, user.roles, "SELLER")}
                          disabled={isUpdating}
                        >
                          {isUpdating ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : isSeller ? (
                            "Remove Seller"
                          ) : (
                            "Make Seller"
                          )}
                        </Button>
                      )}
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
