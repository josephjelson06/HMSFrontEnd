'use client';

import React, { useEffect, useMemo, useState } from 'react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminUsersApi } from '@/lib/api/admin/users';
import { adminRolesApi } from '@/lib/api/admin/roles';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { AdminUser } from '@/lib/types/user';
import type { AdminRole } from '@/lib/types/roles';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

type Tab = 'users' | 'roles';

const UsersManagement: React.FC = () => {
  const [tab, setTab] = useState<Tab>('users');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        if (tab === 'users') {
          const response = await adminUsersApi.list({
            page,
            limit,
            search: debouncedSearch || undefined
          });
          if (!mounted) return;
          setUsers(response.items ?? []);
          setTotal(response.pagination?.total ?? 0);
        } else {
          const response = await adminRolesApi.list();
          if (!mounted) return;
          setRoles(response);
          setTotal(response.length);
        }
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load users');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [tab, page, limit, debouncedSearch]);

  const roleRows = useMemo(() => {
    const lowered = debouncedSearch.trim().toLowerCase();
    if (!lowered) return roles;
    return roles.filter((role) => {
      const haystack = `${role.name} ${role.display_name} ${role.description ?? ''}`.toLowerCase();
      return haystack.includes(lowered);
    });
  }, [roles, debouncedSearch]);

  const totalPages = tab === 'users'
    ? Math.max(1, Math.ceil(total / limit))
    : Math.max(1, Math.ceil(roleRows.length / limit));

  const pagedRoles = useMemo(() => {
    const start = (page - 1) * limit;
    return roleRows.slice(start, start + limit);
  }, [roleRows, page, limit]);

  return (
    <div className="p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">Access Control</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-2">Users and roles from API modules</p>
      </div>

      <GlassCard className="flex flex-col md:flex-row gap-3 md:items-center" noPadding>
        <div className="px-4 py-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setTab('users');
            }}
            className={`px-4 py-2 rounded-xl text-xs uppercase font-bold ${tab === 'users' ? 'bg-white dark:bg-white/10' : 'bg-black/5 dark:bg-white/5'}`}
          >
            Users
          </button>
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setTab('roles');
            }}
            className={`px-4 py-2 rounded-xl text-xs uppercase font-bold ${tab === 'roles' ? 'bg-white dark:bg-white/10' : 'bg-black/5 dark:bg-white/5'}`}
          >
            Roles
          </button>
        </div>
        <div className="px-4 pb-3 md:pb-0 flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder={tab === 'users' ? 'Search users...' : 'Search roles...'}
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && tab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Roles</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 text-sm font-semibold">{`${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.id}</td>
                    <td className="px-6 py-4 text-sm">{user.email}</td>
                    <td className="px-6 py-4 text-xs uppercase">{(user.roles ?? []).join(', ') || '-'}</td>
                    <td className="px-6 py-4 text-xs uppercase">{user.is_active ? 'Active' : 'Inactive'}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(user.created_at)}</td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-500" colSpan={5}>No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {!loading && !error && tab === 'roles' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Display Name</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">System</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pagedRoles.map((role) => (
                  <tr key={role.id}>
                    <td className="px-6 py-4 text-xs uppercase font-semibold">{role.name}</td>
                    <td className="px-6 py-4 text-sm">{role.display_name}</td>
                    <td className="px-6 py-4 text-sm">{role.description ?? '-'}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(role.is_system ? 'yes' : 'no')}</td>
                  </tr>
                ))}
                {pagedRoles.length === 0 && (
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-500" colSpan={4}>No roles found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      <Pagination
        currentPage={Math.min(page, totalPages)}
        totalPages={totalPages}
        onPageChange={setPage}
        itemsPerPage={limit}
        onItemsPerPageChange={(value) => {
          setPage(1);
          setLimit(value);
        }}
        totalItems={tab === 'users' ? total : roleRows.length}
      />
    </div>
  );
};

export default UsersManagement;
