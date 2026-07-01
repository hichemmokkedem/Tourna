import React, { useState, useEffect, useCallback } from 'react';
import {
  SearchIcon, ChevronDownIcon, EyeIcon, BanIcon, XIcon
} from '../AdminDashboard/Icons';
import AdminSidebar from '../../components/AdminSidebar/AdminSidebar';
import { useSidebar } from '../../hooks/useSidebar';
import API from '../../api/axios';

const AdminUtilisateurs = () => {
  const [collapsed] = useSidebar();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterRole, setFilterRole] = useState('Tous les rôles');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  /* ── Fetch users ── */
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/users');
      setUsers(res.data || []);
    } catch {
      showToast('Erreur lors du chargement des utilisateurs.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  /* ── Toast ── */
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const showToast = (text, type = 'success') => setToast({ type, text });

  /* ── Toggle active status ── */
  const handleToggleStatus = async (id) => {
    try {
      await API.patch(`/admin/users/${id}/status`);
      setUsers(prev => prev.map(u => u.id === id
        ? { ...u, is_active: u.is_active ? 0 : 1 }
        : u
      ));
      showToast('Statut utilisateur mis à jour', 'success');
    } catch {
      showToast('Erreur lors de la mise à jour du statut', 'error');
    }
  };

  /* ── Change role ── */
  const handleChangeRole = async (id, newRole) => {
    try {
      await API.patch(`/admin/users/${id}/role`, { role: newRole });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role: newRole } : u));
      showToast('Rôle utilisateur mis à jour', 'success');
    } catch {
      showToast('Erreur lors du changement de rôle', 'error');
    }
  };

  /* ── Filter ── */
  const filtered = users.filter(u => {
    const matchesSearch =
      (u.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(u.id).includes(searchTerm) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterRole === 'Tous les rôles' || u.role === filterRole;
    return matchesSearch && matchesFilter;
  });

  /* ── Stats ── */
  const total      = users.length;
  const actifs     = users.filter(u => u.is_active).length;
  const suspendus  = users.filter(u => !u.is_active).length;
  const admins     = users.filter(u => u.role === 'admin').length;

  const renderStatusBadge = (is_active) => (
    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${is_active ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-455' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-455'}`}>
      {is_active ? 'Actif' : 'Suspendu'}
    </span>
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <AdminSidebar activePage="utilisateurs" />

      <main className="min-h-screen transition-all duration-300 px-6 py-8" style={{ marginLeft: collapsed ? '72px' : '260px' }}>
        <header className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Utilisateurs</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Gérez les utilisateurs de la plateforme.</p>
        </header>

        {/* STATS */}
        <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Total', value: total },
            { label: 'Actifs', value: actifs },
            { label: 'Suspendus', value: suspendus },
            { label: 'Admins', value: admins },
          ].map(s => (
            <div key={s.label} className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{loading ? '…' : s.value}</p>
            </div>
          ))}
        </section>

        {/* SEARCH + FILTER */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <SearchIcon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par nom, email, ID…"
                className="w-full border-none bg-transparent text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="inline-flex items-center gap-2 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 shadow-sm"
            >
              {filterRole}
              <ChevronDownIcon />
            </button>
            {filterOpen && (
              <div className="absolute right-0 z-10 mt-2 w-60 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 shadow-lg">
                {['Tous les rôles', 'user', 'admin'].map(opt => (
                  <button
                    key={opt}
                    onClick={() => { setFilterRole(opt); setFilterOpen(false); }}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm ${filterRole === opt ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-455' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                  >
                    <span>{filterRole === opt ? '✓' : ''}</span>
                    {opt === 'Tous les rôles' ? opt : opt.charAt(0).toUpperCase() + opt.slice(1)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* TABLE */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <p className="text-4xl mb-3">👤</p>
              <p>Aucun utilisateur trouvé.</p>
            </div>
          ) : (
            <table className="w-full border-separate border-spacing-0 text-left">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  {['ID', 'Nom', 'Email', 'Téléphone', 'Rôle', 'Statut', 'Actions'].map(header => (
                    <th key={header} className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id} className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">#{u.id}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 font-medium">{u.full_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{u.email}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{u.phone || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      <select
                        value={u.role}
                        onChange={(e) => handleChangeRole(u.id, e.target.value)}
                        className="rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-3 py-2 text-sm text-slate-700 dark:text-slate-350 outline-none focus:border-emerald-400"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">{renderStatusBadge(u.is_active)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-600"
                          onClick={() => setSelectedUser(u)}
                          title="Voir profil"
                        >
                          <EyeIcon />
                        </button>
                        <button
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border transition
                            ${u.is_active
                              ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                            }`}
                          onClick={() => handleToggleStatus(u.id)}
                          title={u.is_active ? 'Suspendre' : 'Activer'}
                        >
                          <BanIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* DETAIL MODAL */}
        {selectedUser && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 px-4 py-8">
            <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Profil de {selectedUser.full_name}</h2>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-600"
                  onClick={() => setSelectedUser(null)}
                >
                  <XIcon />
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ['ID', `#${selectedUser.id}`],
                  ['Nom', selectedUser.full_name],
                  ['Email', selectedUser.email],
                  ['Téléphone', selectedUser.phone || '—'],
                  ['Rôle', selectedUser.role],
                  ['Inscrit le', selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleDateString('fr-FR') : '—'],
                  ['Statut', selectedUser.is_active ? 'Actif' : 'Suspendu'],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-3xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-700/50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TOAST */}
        {toast && (
          <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-4 rounded-3xl border px-5 py-4 shadow-xl dark:border-slate-700
            ${toast.type === 'error' ? 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-455' : 'border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-800 text-slate-705 dark:text-slate-300'}`}>
            <p className="text-sm font-medium">{toast.text}</p>
            <button className="text-slate-400 dark:text-slate-400 hover:text-slate-750 dark:hover:text-white" onClick={() => setToast(null)}><XIcon /></button>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminUtilisateurs;
