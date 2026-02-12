'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { KeyRound, Lock, Mail, MoreHorizontal, Plus, Shield, ShieldAlert, Trash2, UserPlus } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import GlassDropdown from './ui/GlassDropdown';
import Pagination from './ui/Pagination';
import AddUserModal from './AddUserModal';
import CreateRoleModal from './CreateRoleModal';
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
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);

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

  const totalItems = tab === 'users' ? total : roleRows.length;

  return (
    <div className="p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">Access Control</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-2">Team Governance and Platform Security</p>
        </div>

        <div className="flex gap-3">
          {tab === 'users' ? (
            <button
              onClick={() => setIsAddUserOpen(true)}
              className="flex items-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-black px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
            >
              <UserPlus size={18} strokeWidth={3} />
              Invite Member
            </button>
          ) : (
            <button
              onClick={() => setIsCreateRoleOpen(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
            >
              <Shield size={18} strokeWidth={3} />
              New Custom Role
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
        <div className="flex p-1.5 rounded-[1.5rem] bg-black/5 dark:bg-white/5 border border-white/5 w-fit">
          <button
            onClick={() => {
              setPage(1);
              setTab('users');
            }}
            className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'users' ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
          >
            Users Registry
          </button>
          <button
            onClick={() => {
              setPage(1);
              setTab('roles');
            }}
            className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'roles' ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
          >
            System Roles
          </button>
        </div>

        <div className="relative w-full md:w-80 group">
          <input
            type="text"
            placeholder={tab === 'users' ? 'Search Team Member...' : 'Search Role...'}
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            className="w-full bg-white/40 dark:bg-black/40 border border-white/10 rounded-2xl py-3 px-4 text-xs font-bold dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all backdrop-blur-md shadow-sm"
          />
        </div>
      </div>

      {error && (
        <GlassCard className="border-red-500/30">
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      )}

      {loading && (
        <GlassCard>
          <p className="text-sm text-gray-500">Loading {tab === 'users' ? 'users' : 'roles'}...</p>
        </GlassCard>
      )}

      {!loading && tab === 'users' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {users.map((user) => {
              const fullName = `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.email;
              const initials = fullName
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() ?? '')
                .join('') || 'U';

              return (
                <GlassCard key={user.id} noPadding className="group flex flex-col h-full border-white/10 hover:border-blue-500/30">
                  <div className="p-6 pb-0 flex justify-between items-start">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-[1.5rem] bg-blue-500/10 flex items-center justify-center shadow-inner overflow-hidden border-2 border-white/40 dark:border-white/5 text-lg font-black text-blue-600 dark:text-blue-300">
                        {initials}
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-[#050505] shadow-sm ${user.is_active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                    </div>
                    <GlassDropdown
                      trigger={(
                        <button className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-gray-500 transition-all">
                          <MoreHorizontal size={20} />
                        </button>
                      )}
                      items={[
                        { icon: KeyRound, label: 'Reset Security', onClick: () => undefined },
                        { icon: ShieldAlert, label: 'Deactivate', onClick: () => undefined, variant: 'warning', hasSeparatorAfter: true },
                        { icon: Trash2, label: 'Remove Identity', onClick: () => undefined, variant: 'danger' }
                      ]}
                    />
                  </div>

                  <div className="p-6 space-y-5 flex-1 flex flex-col">
                    <div>
                      <h3 className="text-lg font-black dark:text-white leading-none mb-1 uppercase tracking-tighter">{fullName}</h3>
                      <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">{user.id}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(user.roles ?? []).length > 0 ? (
                        user.roles.map((role) => (
                          <span key={`${user.id}-${role}`} className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border bg-blue-500/10 text-blue-500 border-blue-500/20">
                            {toUiStatus(role)}
                          </span>
                        ))
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border bg-zinc-500/10 text-zinc-500 border-zinc-500/20">
                          No Role
                        </span>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/5 space-y-3">
                      <a href={`mailto:${user.email}`} className="flex items-center gap-2 group/link">
                        <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gray-500 group-hover/link:text-blue-500 transition-colors">
                          <Mail size={14} />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 group-hover/link:text-blue-500 transition-colors truncate max-w-[160px]">{user.email}</span>
                      </a>
                    </div>

                    <div className="mt-auto pt-6 flex items-center justify-between border-t border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[8px] font-black text-gray-500 uppercase">Status</span>
                        <span className={`text-[10px] font-bold uppercase ${user.is_active ? 'text-emerald-500' : 'text-zinc-500'}`}>{user.is_active ? 'Active' : 'Inactive'}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[8px] font-black text-gray-500 uppercase">Joined</span>
                        <span className="text-[10px] font-bold dark:text-gray-300">{toUiDate(user.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
          {users.length === 0 && (
            <GlassCard>
              <p className="text-sm text-gray-500">No users found.</p>
            </GlassCard>
          )}
        </>
      )}

      {!loading && tab === 'roles' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {pagedRoles.map((role) => {
              const tone = role.is_system
                ? 'bg-purple-600/10 text-purple-600'
                : 'bg-orange-600/10 text-orange-600';

              return (
                <GlassCard key={role.id} noPadding className="group border-white/10 hover:border-blue-500/30 h-full flex flex-col">
                  <div className="p-8 pb-0">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-xl ${tone}`}>
                      <Shield size={28} />
                    </div>
                    <h3 className="text-xl font-black dark:text-white tracking-tighter uppercase mb-2">{role.display_name || role.name}</h3>
                    <p className="text-xs font-medium text-gray-500 leading-relaxed mb-8 line-clamp-3">{role.description ?? 'No description provided.'}</p>
                  </div>

                  <div className="p-8 pt-0 mt-auto">
                    <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/[0.02] border border-white/5 mb-6 flex justify-between items-center">
                      <div>
                        <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Role Code</p>
                        <p className="text-sm font-black dark:text-white font-mono">{role.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">System</p>
                        <p className="text-sm font-black dark:text-white uppercase">{role.is_system ? 'Yes' : 'No'}</p>
                      </div>
                    </div>

                    <button className="w-full py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
                      <Lock size={14} />
                      Entitlements
                    </button>
                  </div>
                </GlassCard>
              );
            })}

            <button
              onClick={() => setIsCreateRoleOpen(true)}
              className="group flex flex-col items-center justify-center p-8 rounded-[2.5rem] border-2 border-dashed border-white/10 bg-black/5 dark:bg-white/[0.01] hover:border-blue-500/50 hover:bg-blue-500/5 transition-all h-full min-h-[300px]"
            >
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-gray-500 group-hover:text-blue-500 group-hover:scale-110 transition-all mb-4">
                <Plus size={32} />
              </div>
              <h4 className="text-sm font-black dark:text-white uppercase tracking-widest">New System Role</h4>
              <p className="text-[10px] font-bold text-gray-500 uppercase mt-2">Grant Unique Rights</p>
            </button>
          </div>

          {pagedRoles.length === 0 && (
            <GlassCard>
              <p className="text-sm text-gray-500">No roles found.</p>
            </GlassCard>
          )}
        </>
      )}

      <Pagination
        currentPage={Math.min(page, totalPages)}
        totalPages={totalPages}
        onPageChange={setPage}
        itemsPerPage={limit}
        onItemsPerPageChange={(value) => {
          setPage(1);
          setLimit(value);
        }}
        totalItems={totalItems}
      />

      <AddUserModal isOpen={isAddUserOpen} onClose={() => setIsAddUserOpen(false)} />
      <CreateRoleModal isOpen={isCreateRoleOpen} onClose={() => setIsCreateRoleOpen(false)} />
    </div>
  );
};

export default UsersManagement;
