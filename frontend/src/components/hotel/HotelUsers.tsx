'use client';

import React, { useEffect, useMemo, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import AddHotelUserModal from './AddHotelUserModal';
import CreateHotelRoleModal from './CreateHotelRoleModal';
import { hotelUsersApi } from '@/lib/api/hotel/users';
import { hotelRolesApi } from '@/lib/api/hotel/roles';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { HotelUser } from '@/lib/types/hotel-users';
import type { HotelRole } from '@/lib/types/hotel-roles';
import { toUiDate } from '@/lib/adapters/formatters';

type Tab = 'STAFF' | 'ROLES';

const HotelUsers: React.FC<{ initialTab?: Tab }> = ({ initialTab = 'STAFF' }) => {
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);

  const [users, setUsers] = useState<HotelUser[]>([]);
  const [roles, setRoles] = useState<HotelRole[]>([]);

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creatingUser, setCreatingUser] = useState(false);
  const [creatingRole, setCreatingRole] = useState(false);
  const [reloadUsersToken, setReloadUsersToken] = useState(0);
  const [reloadRolesToken, setReloadRolesToken] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  const handleCreateUser = async (payload: {
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
    role_id: string;
    is_active?: boolean;
  }) => {
    setCreatingUser(true);
    setError(null);
    try {
      await hotelUsersApi.create(payload);
      setIsAddModalOpen(false);
      setActiveTab('STAFF');
      setCurrentPage(1);
      setReloadUsersToken((value) => value + 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create user');
      throw err;
    } finally {
      setCreatingUser(false);
    }
  };

  const handleCreateRole = async (payload: {
    name: string;
    display_name: string;
    description?: string;
    permissions: string[];
  }) => {
    setCreatingRole(true);
    setError(null);
    try {
      await hotelRolesApi.create(payload);
      setIsRoleModalOpen(false);
      setActiveTab('ROLES');
      setCurrentPage(1);
      setReloadRolesToken((value) => value + 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create role');
      throw err;
    } finally {
      setCreatingRole(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const loadRoles = async () => {
      setLoadingRoles(true);
      try {
        const response = await hotelRolesApi.list();
        if (!mounted) return;
        setRoles(response);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load roles');
      } finally {
        if (mounted) setLoadingRoles(false);
      }
    };

    void loadRoles();
    return () => {
      mounted = false;
    };
  }, [reloadRolesToken]);

  useEffect(() => {
    let mounted = true;
    const loadUsers = async () => {
      setLoadingUsers(true);
      setError(null);
      try {
        const response = await hotelUsersApi.list({
          page: currentPage,
          limit: itemsPerPage,
          search: debouncedSearch || undefined
        });

        if (!mounted) return;
        setUsers(response.items ?? []);
        setTotalUsers(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load hotel users');
      } finally {
        if (mounted) setLoadingUsers(false);
      }
    };

    if (activeTab === 'STAFF') {
      void loadUsers();
    }

    return () => {
      mounted = false;
    };
  }, [activeTab, currentPage, itemsPerPage, debouncedSearch, reloadUsersToken]);

  const filteredRoles = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) return roles;
    return roles.filter((role) => {
      return (
        role.name.toLowerCase().includes(query) ||
        role.display_name.toLowerCase().includes(query) ||
        String(role.description ?? '').toLowerCase().includes(query)
      );
    });
  }, [roles, debouncedSearch]);

  const roleStart = (currentPage - 1) * itemsPerPage;
  const pagedRoles = filteredRoles.slice(roleStart, roleStart + itemsPerPage);

  const totalPages =
    activeTab === 'STAFF'
      ? Math.max(1, Math.ceil(totalUsers / itemsPerPage))
      : Math.max(1, Math.ceil(filteredRoles.length / itemsPerPage));

  const totalItems = activeTab === 'STAFF' ? totalUsers : filteredRoles.length;

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Team Management</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Staff and role data from `/hotel/users` and `/hotel/roles`</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest"
          >
            Add Staff
          </button>
          <button
            onClick={() => setIsRoleModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-black uppercase tracking-widest"
          >
            Create Role
          </button>
        </div>
      </div>

      <GlassCard className="flex flex-col lg:flex-row gap-3 lg:items-center" noPadding>
        <div className="px-4 py-3 flex gap-2">
          <button
            onClick={() => {
              setCurrentPage(1);
              setActiveTab('STAFF');
            }}
            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
              activeTab === 'STAFF' ? 'bg-blue-600 text-white' : 'bg-black/5 dark:bg-white/5 text-gray-500'
            }`}
          >
            Staff
          </button>

          <button
            onClick={() => {
              setCurrentPage(1);
              setActiveTab('ROLES');
            }}
            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
              activeTab === 'ROLES' ? 'bg-blue-600 text-white' : 'bg-black/5 dark:bg-white/5 text-gray-500'
            }`}
          >
            Roles
          </button>
        </div>

        <div className="px-4 pb-3 lg:pb-0 flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setCurrentPage(1);
              setSearch(event.target.value);
            }}
            placeholder={activeTab === 'STAFF' ? 'Search name or email...' : 'Search role name...'}
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
      </GlassCard>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {activeTab === 'STAFF' && (
        <GlassCard noPadding className="overflow-hidden border-white/10">
          {loadingUsers && <p className="p-6 text-sm text-gray-500">Loading staff...</p>}
          {!loadingUsers && users.length === 0 && <p className="p-6 text-sm text-gray-500">No staff found.</p>}

          {!loadingUsers && users.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Roles</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Created</th>
                    <th className="px-6 py-4">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold dark:text-white">{`${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.email}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </td>
                      <td className="px-6 py-4 text-xs uppercase">{user.roles.join(', ') || '-'}</td>
                      <td className="px-6 py-4 text-xs uppercase">{user.is_active ? 'Active' : 'Inactive'}</td>
                      <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(user.created_at)}</td>
                      <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(user.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      )}

      {activeTab === 'ROLES' && (
        <GlassCard noPadding className="overflow-hidden border-white/10">
          {loadingRoles && <p className="p-6 text-sm text-gray-500">Loading roles...</p>}
          {!loadingRoles && filteredRoles.length === 0 && <p className="p-6 text-sm text-gray-500">No roles found.</p>}

          {!loadingRoles && filteredRoles.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">System</th>
                    <th className="px-6 py-4">Permissions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {pagedRoles.map((role) => (
                    <tr key={role.id}>
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold dark:text-white">{role.display_name}</p>
                        <p className="text-xs text-gray-500">{role.description ?? '-'}</p>
                      </td>
                      <td className="px-6 py-4 text-xs font-mono">{role.name}</td>
                      <td className="px-6 py-4 text-xs uppercase">{role.is_system ? 'Yes' : 'No'}</td>
                      <td className="px-6 py-4 text-xs uppercase">{role.permissions.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      )}

      <Pagination
        currentPage={Math.min(currentPage, totalPages)}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={(value) => {
          setCurrentPage(1);
          setItemsPerPage(value);
        }}
        totalItems={totalItems}
      />

      <AddHotelUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        roles={roles}
        onSubmit={handleCreateUser}
        submitting={creatingUser}
      />
      <CreateHotelRoleModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        onSubmit={handleCreateRole}
        submitting={creatingRole}
      />
    </div>
  );
};

export default HotelUsers;
