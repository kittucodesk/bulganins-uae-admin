import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { apiRequest, type ApiPagination } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Badge, Button, Card, EmptyState, Field, Input, LoadingState, Modal, PageHeader, PaginationBar, Select } from "../components/ui";

export function UsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", roleId: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([
        apiRequest<any[]>("/api/admin/users"),
        apiRequest<any[]>("/api/admin/users/roles/all"),
      ]);
      setUsers(uRes.data);
      setRoles(rRes.data);
      if (!form.roleId && rRes.data[0]) setForm((f) => ({ ...f, roleId: String(rRes.data[0].id) }));
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const createUser = async () => {
    try {
      await apiRequest("/api/admin/users", {
        method: "POST",
        body: JSON.stringify({ ...form, roleId: Number(form.roleId) }),
      });
      toast.success("User created.");
      setModalOpen(false);
      setForm({ name: "", email: "", password: "", roleId: roles[0] ? String(roles[0].id) : "" });
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Roles"
        subtitle="Manage CMS administrators, content editors, property managers, and sales users."
        actions={<Button onClick={() => setModalOpen(true)}><Plus className="w-3.5 h-3.5" /> Add User</Button>}
      />

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Last Login</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3">
                    <div className="font-semibold">{u.name}</div>
                    <div className="text-[11px] text-[#69717A]">{u.email}</div>
                  </td>
                  <td className="px-5 py-3"><Badge tone="navy">{u.role?.name}</Badge></td>
                  <td className="px-5 py-3 text-[#69717A]">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never"}</td>
                  <td className="px-5 py-3"><Badge tone={u.isActive ? "success" : "danger"}>{u.isActive ? "Active" : "Disabled"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#071D3A]">Role Permission Matrix</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((r) => (
            <div key={r.id} className="p-4 rounded-xl bg-[#FAFAF9] border border-black/10 space-y-2">
              <div className="font-semibold text-sm text-[#071D3A]">{r.name}</div>
              <p className="text-[11px] text-[#69717A]">{r.description}</p>
              <div className="text-[10px] text-[#4B0C19] font-semibold">
                {r.permissions?.length ?? 0} permissions assigned
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={modalOpen} title="Create CMS User" onClose={() => setModalOpen(false)} footer={<><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={() => void createUser()}>Create User</Button></>}>
        <div className="space-y-4">
          <Field label="Full Name" required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Email" required><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Password" required><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
          <Field label="Role" required>
            <Select value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })}>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
          </Field>
        </div>
      </Modal>
    </div>
  );
}

export function AuditLogsPage() {
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [pagination, setPagination] = useState<ApiPagination>();
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any[]>("/api/admin/audit-logs", { params: { page, limit: 25 } });
      setItems(res.data);
      setPagination(res.pagination);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <PageHeader title="Audit Logs" subtitle="Security and activity history across all CMS modules." />
      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState title="No audit logs yet" />
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Module</th>
                <th className="px-5 py-3">Summary</th>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {items.map((l) => (
                <tr key={l.id}>
                  <td className="px-5 py-3"><Badge tone="navy">{l.action}</Badge></td>
                  <td className="px-5 py-3">{l.module}</td>
                  <td className="px-5 py-3 text-[#69717A]">{l.summary ?? "-"}</td>
                  <td className="px-5 py-3">{l.user?.name ?? "System"}</td>
                  <td className="px-5 py-3 text-[#69717A]">{new Date(l.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <PaginationBar pagination={pagination} onPageChange={setPage} />
      </Card>
    </div>
  );
}
