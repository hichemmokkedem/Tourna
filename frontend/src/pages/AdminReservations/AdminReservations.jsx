import React, { useState, useEffect, useCallback } from 'react';
import { SearchIcon, ChevronDownIcon, EyeIcon, XIcon } from '../AdminDashboard/Icons';
import AdminSidebar from '../../components/AdminSidebar/AdminSidebar';
import { useSidebar } from '../../hooks/useSidebar';
import API from '../../api/axios';

const CancelIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const STATUS_MAP = {
  in_progress: { label: 'En cours', classes: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' },
  completed:   { label: 'Terminée',  classes: 'bg-slate-100 dark:bg-slate-700 text-slate-705 dark:text-slate-300' },
  cancelled:   { label: 'Annulée',   classes: 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' },
  pending:     { label: 'En attente',classes: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' },
};

const AdminReservations = () => {
  const [collapsed] = useSidebar();
  const [reservations, setReservations] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatut, setFilterStatut] = useState('Tous les statuts');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedResa, setSelectedResa] = useState(null);
  const [toast, setToast] = useState(null);
  // Confirmation modal
  const [confirmCancel, setConfirmCancel] = useState(null); // { id, label }
  const [cancelling, setCancelling] = useState(false);

  /* ── Fetch all reservations ── */
  const fetchReservations = useCallback(async () => {
    try {
      setLoadingData(true);
      const res = await API.get('/admin/reservations');
      setReservations(res.data || []);
    } catch (err) {
      showToast('Erreur lors du chargement des réservations.', 'error');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => { fetchReservations(); }, [fetchReservations]);

  /* ── Toast helper ── */
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  /* ── Cancel reservation via API ── */
  const handleConfirmCancel = async () => {
    if (!confirmCancel) return;
    setCancelling(true);
    try {
      await API.patch(`/admin/reservations/${confirmCancel.id}/cancel`);
      setReservations(prev =>
        prev.map(r => r.id === confirmCancel.id ? { ...r, status: 'cancelled' } : r)
      );
      // Close detail modal if it was showing this reservation
      if (selectedResa?.id === confirmCancel.id) {
        setSelectedResa(prev => prev ? { ...prev, status: 'cancelled' } : null);
      }
      showToast('Réservation annulée avec succès.', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de l\'annulation.', 'error');
    } finally {
      setCancelling(false);
      setConfirmCancel(null);
    }
  };

  /* ── Filter ── */
  const FILTER_OPTIONS = ['Tous les statuts', 'En cours', 'Terminée', 'Annulée', 'En attente'];

  const filtered = reservations.filter(r => {
    const label = STATUS_MAP[r.status]?.label || r.status;
    const matchSearch =
      (r.user_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(r.id).includes(searchTerm) ||
      (r.vehicle_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchFilter =
      filterStatut === 'Tous les statuts' || label === filterStatut;
    return matchSearch && matchFilter;
  });

  /* ── Stats ── */
  const total     = reservations.length;
  const enCours   = reservations.filter(r => r.status === 'in_progress').length;
  const terminees = reservations.filter(r => r.status === 'completed').length;
  const revenus   = reservations
    .filter(r => r.status !== 'cancelled')
    .reduce((acc, r) => acc + parseFloat(r.total_price || 0), 0);

  const renderBadge = (status) => {
    const s = STATUS_MAP[status] || { label: status, classes: 'bg-slate-100 text-slate-700' };
    return (
      <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${s.classes}`}>
        {s.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <AdminSidebar activePage="reservations" />

      <main
        className="min-h-screen transition-all duration-300 px-6 py-8"
        style={{ marginLeft: collapsed ? '72px' : '260px' }}
      >
        <header className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Réservations</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Gérez toutes les réservations de la plateforme.</p>
        </header>

        {/* STATS */}
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Total', value: total, color: 'text-slate-900 dark:text-white' },
            { label: 'En cours', value: enCours, color: 'text-emerald-600 dark:text-emerald-450' },
            { label: 'Terminées', value: terminees, color: 'text-slate-900 dark:text-white' },
            { label: 'Revenus', value: `${revenus.toFixed(2)} €`, color: 'text-emerald-700 dark:text-emerald-400' },
          ].map(stat => (
            <div key={stat.label} className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className={`mt-3 text-3xl font-bold ${stat.color}`}>{loadingData ? '…' : stat.value}</p>
            </div>
          ))}
        </div>

        {/* SEARCH + FILTER */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <SearchIcon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par utilisateur, véhicule, ID…"
                className="w-full border-none bg-transparent text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="inline-flex items-center gap-2 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 shadow-sm"
            >
              {filterStatut}
              <ChevronDownIcon />
            </button>
            {filterOpen && (
              <div className="absolute right-0 z-10 mt-2 w-60 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 shadow-lg">
                {FILTER_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    onClick={() => { setFilterStatut(opt); setFilterOpen(false); }}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm ${filterStatut === opt ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                  >
                    <span>{filterStatut === opt ? '✓' : ''}</span>{opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* TABLE */}
        <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          {loadingData ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <p className="text-4xl mb-3">📋</p>
              <p>Aucune réservation trouvée.</p>
            </div>
          ) : (
            <table className="min-w-full border-separate border-spacing-0 text-left">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  {['ID', 'Utilisateur', 'Véhicule', 'Station', 'Début', 'Coût', 'Statut', 'Actions'].map(h => (
                    <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id} className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">#{r.id}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{r.user_name || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{r.vehicle_name || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{r.station_name || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                      {r.start_time ? new Date(r.start_time).toLocaleDateString('fr-FR') : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {r.total_price != null ? `${parseFloat(r.total_price).toFixed(2)} €` : '—'}
                    </td>
                    <td className="px-6 py-4">{renderBadge(r.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-650 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-600"
                          onClick={() => setSelectedResa(r)}
                          title="Voir détails"
                        >
                          <EyeIcon />
                        </button>
                        {['in_progress', 'pending'].includes(r.status) && (
                          <button
                            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                            onClick={() => setConfirmCancel({ id: r.id, label: `#${r.id} — ${r.user_name || ''}` })}
                            title="Annuler"
                          >
                            <CancelIcon />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* DETAIL MODAL */}
        {selectedResa && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 px-4 py-8">
            <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Détails de la réservation #{selectedResa.id}
                </h2>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-600"
                  onClick={() => setSelectedResa(null)}
                >
                  <XIcon />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ['Utilisateur', selectedResa.user_name || '—'],
                  ['Véhicule', selectedResa.vehicle_name || '—'],
                  ['Station', selectedResa.station_name || '—'],
                  ['Début', selectedResa.start_time ? new Date(selectedResa.start_time).toLocaleString('fr-FR') : '—'],
                  ['Fin', selectedResa.end_time ? new Date(selectedResa.end_time).toLocaleString('fr-FR') : 'En cours'],
                  ['Coût total', selectedResa.total_price != null ? `${parseFloat(selectedResa.total_price).toFixed(2)} €` : '—'],
                  ['Statut', STATUS_MAP[selectedResa.status]?.label || selectedResa.status],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{value}</p>
                  </div>
                ))}
              </div>

              {/* Cancel from detail modal */}
              {['in_progress', 'pending'].includes(selectedResa.status) && (
                <button
                  onClick={() => {
                    setConfirmCancel({ id: selectedResa.id, label: `#${selectedResa.id} — ${selectedResa.user_name || ''}` });
                  }}
                  className="mt-6 w-full flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-100 transition"
                >
                  <CancelIcon /> Annuler cette réservation
                </button>
              )}
            </div>
          </div>
        )}

        {/* CONFIRM CANCEL MODAL */}
        {confirmCancel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4">
            <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 shadow-2xl">
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mb-4">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Confirmer l'annulation</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                  Voulez-vous annuler la réservation <span className="font-semibold text-slate-700 dark:text-slate-300">{confirmCancel.label}</span> ? Cette action est irréversible.
                </p>
                <div className="flex w-full gap-3">
                  <button
                    onClick={() => setConfirmCancel(null)}
                    disabled={cancelling}
                    className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 py-3 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 transition disabled:opacity-50"
                  >
                    Retour
                  </button>
                  <button
                    onClick={handleConfirmCancel}
                    disabled={cancelling}
                    className="flex-1 rounded-2xl bg-rose-500 py-3 text-sm font-semibold text-white hover:bg-rose-600 transition disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {cancelling
                      ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Annulation…</>
                      : 'Confirmer'
                    }
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TOAST */}
        {toast && (
          <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-4 rounded-3xl border px-5 py-4 shadow-xl transition-all
            ${toast.type === 'error' ? 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-455' : 'border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
            <p className="text-sm font-medium">{toast.msg}</p>
            <button className="text-slate-400 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white transition" onClick={() => setToast(null)}>
              <XIcon />
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminReservations;
