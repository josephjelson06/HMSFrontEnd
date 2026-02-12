'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Key, Mail, MoreHorizontal, MoreVertical, Phone, Plus, Shield, ShieldAlert, TrendingUp, Trash2, UserPlus } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import GlassDropdown from '@/components/ui/GlassDropdown';
import Pagination from '@/components/ui/Pagination';
import AddHotelUserModal from './AddHotelUserModal';
import CreateHotelRoleModal from './CreateHotelRoleModal';
import { hotelUsersApi } from '@/lib/api/hotel/users';
import { hotelRolesApi } from '@/lib/api/hotel/roles';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { HotelUser } from '@/lib/types/hotel-users';
import type { HotelRole } from '@/lib/types/hotel-roles';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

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
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto min-h-full">
      <div className="flex flex-col lg:flex-row gap-10 lg:items-start justify-between">
        <div className="flex-1 space-y-6 max-w-2xl">
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">Team Sovereignty</h1>
            <p className="text-xs md:text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em]">Staff Access and RBAC Configuration</p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-3 bg-accent-orange text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-orange-500/30 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <UserPlus size={20} strokeWidth={3} />
              Invite New Staff
            </button>
            <button
              onClick={() => setIsRoleModalOpen(true)}
              className="flex items-center gap-3 bg-blue-600 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/30 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <Shield size={20} strokeWidth={3} />
              Create Role
            </button>
          </div>

          <div className="space-y-4 pt-4 max-w-xl">
            <div className="flex p-1.5 rounded-[1.5rem] bg-black/5 dark:bg-white/5 border border-white/5 w-fit">
              <button
                onClick={() => {
                  setCurrentPage(1);
                  setActiveTab('STAFF');
                }}
                className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'STAFF' ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
              >
                Staff Registry
              </button>
              <button
                onClick={() => {
                  setCurrentPage(1);
                  setActiveTab('ROLES');
                }}
                className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'ROLES' ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
              >
                Access Roles
              </button>
            </div>

            <div className="relative w-full group">
              <input
                type="text"
                placeholder={`Search ${activeTab === 'STAFF' ? 'staff identity' : 'role type'}...`}
                value={search}
                onChange={(event) => {
                  setCurrentPage(1);
                  setSearch(event.target.value);
                }}
                className="w-full bg-white/40 dark:bg-black/40 border border-white/10 rounded-[1.5rem] py-4 px-6 text-sm font-bold dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all backdrop-blur-md shadow-sm"
              />
            </div>
          </div>
        </div>

        <div className="lg:w-80 xl:w-96 shrink-0 hidden lg:block animate-in slide-in-from-right-10 duration-1000 delay-300">
          <GlassCard className="h-full border-white/5 bg-black/5 dark:bg-white/[0.02] shadow-sm">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-6">Property Dynamics</h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-black dark:text-white leading-none">{totalItems}</p>
                  <p className="text-[10px] font-bold text-gray-500 uppercase mt-1">Visible Identities</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
                  <TrendingUp size={20} />
                </div>
              </div>
              <div className="h-1.5 w-full bg-black/10 dark:bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[80%] shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                  <p className="text-[8px] font-black text-gray-500 uppercase mb-1">RBAC Roles</p>
                  <p className="text-xs font-black text-blue-500 uppercase tracking-tighter">{roles.length}</p>
                </div>
                <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                  <p className="text-[8px] font-black text-gray-500 uppercase mb-1">Staff State</p>
                  <p className="text-xs font-black text-orange-500 uppercase tracking-tighter">Live</p>
                </div>
              </div>
              <button className="w-full py-3 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all flex items-center justify-center gap-2">
                <ClipboardList size={14} />
                View Audit Logs
              </button>
            </div>
          </GlassCard>
        </div>
      </div>

      {error && (
        <GlassCard className="border-red-500/30">
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      )}

      <div className="relative z-10">
        {activeTab === 'STAFF' ? (
          <div className="space-y-4">
            {loadingUsers ? (
              <GlassCard>
                <p className="text-sm text-gray-500">Loading staff...</p>
              </GlassCard>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
                {users.map((user) => {
                  const fullName = `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.email;
                  const initials = fullName
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((value) => value[0]?.toUpperCase() ?? '')
                    .join('') || 'ST';

                  return (
                    <GlassCard key={user.id} noPadding className="group flex flex-col h-full border-white/10 hover:border-blue-500/30 overflow-hidden min-w-0">
                      <div className="p-6 pb-0 flex justify-between items-start">
                        <div className="relative">
                          <div className="w-16 h-16 rounded-[1.5rem] bg-orange-500/10 flex items-center justify-center shadow-inner overflow-hidden border-2 border-white/40 dark:border-white/5 text-lg font-black text-orange-500">
                            {initials}
                          </div>
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-[#050505] shadow-sm ${user.is_active ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]' : 'bg-gray-400'}`} />
                        </div>
                        <GlassDropdown
                          trigger={
                            <button className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-gray-500 transition-all">
                              <MoreHorizontal size={20} />
                            </button>
                          }
                          items={[
                            { icon: Key, label: 'Reset Password', onClick: () => undefined },
                            { icon: ShieldAlert, label: 'Revoke Access', onClick: () => undefined, variant: 'warning', hasSeparatorAfter: true },
                            { icon: Trash2, label: 'Delete Record', onClick: () => undefined, variant: 'danger' }
                          ]}
                        />
                      </div>

                      <div className="p-6 space-y-5 flex-1 flex flex-col min-w-0">
                        <div className="min-w-0">
                          <h3 className="text-lg font-black dark:text-white leading-tight mb-1 group-hover:text-blue-600 dark:group-hover:text-orange-500 transition-colors uppercase tracking-tighter truncate w-full" title={fullName}>{fullName}</h3>
                          <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">{user.id}</p>
                        </div>

                        <div className="flex gap-2 min-w-0 flex-wrap">
                          {(user.roles ?? []).map((role) => (
                            <span key={`${user.id}-${role}`} className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border bg-blue-500/10 text-blue-500 border-blue-500/20">
                              {toUiStatus(role)}
                            </span>
                          ))}
                          {(user.roles ?? []).length === 0 ? (
                            <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border bg-zinc-500/10 text-zinc-500 border-zinc-500/20">No Role</span>
                          ) : null}
                        </div>

                        <div className="pt-4 border-t border-white/5 space-y-4 min-w-0">
                          <a href={`mailto:${user.email}`} className="flex items-center gap-3 group/link min-w-0" title={user.email}>
                            <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gray-500 group-hover/link:text-blue-500 transition-colors shrink-0">
                              <Mail size={14} />
                            </div>
                            <span className="text-[10px] font-bold text-gray-400 group-hover/link:text-blue-500 transition-colors truncate flex-1">{user.email}</span>
                          </a>
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gray-500 shrink-0">
                              <Phone size={14} />
                            </div>
                            <span className="text-[10px] font-bold text-gray-400 truncate flex-1">N/A</span>
                          </div>
                        </div>

                        <div className="mt-auto pt-6 flex items-center justify-between border-t border-white/5">
                          <div className="flex flex-col min-w-0">
                            <span className="text-[8px] font-black text-gray-500 uppercase">Status</span>
                            <span className={`text-[10px] font-bold uppercase ${user.is_active ? 'text-emerald-500' : 'text-red-500'}`}>{user.is_active ? 'Active' : 'Inactive'}</span>
                          </div>
                          <div className="flex flex-col items-end min-w-0">
                            <span className="text-[8px] font-black text-gray-500 uppercase">Registered</span>
                            <span className="text-[10px] font-bold dark:text-gray-300 truncate">{toUiDate(user.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            )}
            {!loadingUsers && users.length === 0 && (
              <GlassCard>
                <p className="text-sm text-gray-500">No staff records match current filters.</p>
              </GlassCard>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {loadingRoles ? (
              <GlassCard>
                <p className="text-sm text-gray-500">Loading roles...</p>
              </GlassCard>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {pagedRoles.map((role) => {
                  const tone = role.is_system
                    ? 'bg-purple-600/10 text-purple-600'
                    : 'bg-blue-600/10 text-blue-600';

                  return (
                    <GlassCard key={role.id} noPadding className="group border-white/10 hover:border-orange-500/30 h-full flex flex-col">
                      <div className="p-8 pb-0">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-xl ${tone}`}>
                          <Shield size={28} />
                        </div>
                        <h3 className="text-xl font-black dark:text-white tracking-tighter uppercase mb-2 truncate" title={role.display_name || role.name}>{role.display_name || role.name}</h3>
                        <p className="text-xs font-medium text-gray-500 leading-relaxed mb-6 h-12 overflow-hidden">
                          {role.description ?? 'No role description provided.'}
                        </p>
                      </div>

                      <div className="p-8 pt-0 mt-auto">
                        <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/[0.02] border border-white/5 mb-6 flex justify-between items-center">
                          <div>
                            <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Role Code</p>
                            <p className="text-lg font-black dark:text-white">{role.name}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">System</p>
                            <p className="text-xs font-black dark:text-white uppercase">{role.is_system ? 'Yes' : 'No'}</p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button className="flex-1 py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group/btn">
                            <Shield size={14} />
                            Permission Grid
                          </button>
                          <GlassDropdown
                            trigger={
                              <button className="p-3 rounded-xl bg-black/5 dark:bg-white/5 text-gray-500 hover:text-white transition-all">
                                <MoreVertical size={18} />
                              </button>
                            }
                            items={[
                              { icon: Shield, label: 'Edit Identity', onClick: () => undefined },
                              { icon: Trash2, label: 'Delete Role', onClick: () => undefined, variant: 'danger' }
                            ]}
                          />
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}

                <button
                  onClick={() => setIsRoleModalOpen(true)}
                  className="group flex flex-col items-center justify-center p-8 rounded-[2.5rem] border-2 border-dashed border-white/10 bg-black/5 dark:bg-white/[0.01] hover:border-blue-500/50 hover:bg-blue-500/5 transition-all h-full min-h-[300px]"
                >
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-gray-500 group-hover:text-blue-500 group-hover:scale-110 transition-all mb-4">
                    <Plus size={32} />
                  </div>
                  <h4 className="text-sm font-black dark:text-white uppercase tracking-widest">New Custom Role</h4>
                  <p className="text-[10px] font-bold text-gray-500 uppercase mt-2">Define unique rights</p>
                </button>
              </div>
            )}
            {!loadingRoles && filteredRoles.length === 0 && (
              <GlassCard>
                <p className="text-sm text-gray-500">No roles match current filters.</p>
              </GlassCard>
            )}
          </div>
        )}
      </div>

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
