import React, { useState, useEffect } from 'react';
import {
  SearchIcon, ChevronDownIcon
} from '../AdminDashboard/Icons';
import AdminSidebar from '../../components/AdminSidebar/AdminSidebar';
import { useSidebar } from '../../hooks/useSidebar';
import API from '../../api/axios';

const RevenueIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
  </svg>
);
const ArrowUpIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
  </svg>
);
const RefundIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.52"/>
  </svg>
);

const AdminPayments = () => {
  const [collapsed] = useSidebar();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatut, setFilterStatut] = useState('Tous les statuts');
  const [filterOpen, setFilterOpen] = useState(false);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/payments');
      if (res.data.success) {
        const payList = res.data.payments || [];
        setPayments(payList);

        // Process last 7 days of payments for the chart
        const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
        const dailyTotals = { Dim: 0, Lun: 0, Mar: 0, Mer: 0, Jeu: 0, Ven: 0, Sam: 0 };
        
        // Populate totals
        payList.forEach(p => {
          if (p.status === 'completed') {
            const date = new Date(p.created_at || p.paid_at);
            const dayName = days[date.getDay()];
            dailyTotals[dayName] += parseFloat(p.amount);
          }
        });

        // Convert to weekData format starting from Monday
        const orderedDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
        const chartData = orderedDays.map(day => ({
          day,
          value: dailyTotals[day]
        }));
        setWeeklyData(chartData);
      }
    } catch (error) {
      console.error('Error fetching admin payments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const statusMapBackToFront = (status) => {
    if (status === 'completed') return 'Payé';
    if (status === 'pending') return 'En attente';
    if (status === 'cancelled' || status === 'failed') return 'Remboursé';
    return status;
  };

  const filtered = payments.filter(p => {
    const matchSearch = (p.user_name || '').toLowerCase().includes(searchTerm.toLowerCase())
      || p.id.toString().includes(searchTerm)
      || (p.method || '').toLowerCase().includes(searchTerm.toLowerCase());
    const mappedStatus = statusMapBackToFront(p.status);
    const matchFilter = filterStatut === 'Tous les statuts' || mappedStatus === filterStatut;
    return matchSearch && matchFilter;
  });

  const totalRevenu = payments.filter(p => p.status === 'completed').reduce((a, p) => a + parseFloat(p.amount), 0);
  const enAttente = payments.filter(p => p.status === 'pending').reduce((a, p) => a + parseFloat(p.amount), 0);
  const enAttenteCount = payments.filter(p => p.status === 'pending').length;
  const remboursements = payments.filter(p => p.status === 'cancelled' || p.status === 'failed').reduce((a, p) => a + parseFloat(p.amount), 0);
  const remboursementsCount = payments.filter(p => p.status === 'cancelled' || p.status === 'failed').length;

  const renderBadge = (statut) => {
    const label = statusMapBackToFront(statut);
    if (label === 'Payé') return <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">Payé</span>;
    if (label === 'En attente') return <span className="rounded-full bg-slate-100 dark:bg-slate-700 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300">En attente</span>;
    return <span className="rounded-full bg-rose-100 dark:bg-rose-900/30 px-3 py-1 text-xs font-semibold text-rose-700 dark:text-rose-455">Remboursé</span>;
  };

  // Find max value in weeklyData to set heights
  const maxChartValue = Math.max(...weeklyData.map(d => d.value), 100);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <AdminSidebar activePage="paiements" />

      <main className="min-h-screen transition-all duration-300 px-6 py-8" style={{ marginLeft: collapsed ? '72px' : '260px' }}>
        <header className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Paiements</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Historique des paiements et revenus de la plateforme.</p>
        </header>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Revenus totaux</p>
                <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{loading ? '...' : `${totalRevenu.toFixed(2)} €`}</p>
                <span className="text-sm text-slate-500 dark:text-slate-400">Paiements confirmés</span>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                <RevenueIcon />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">En attente</p>
                <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{loading ? '...' : `${enAttente.toFixed(2)} €`}</p>
                <span className="text-sm text-slate-500 dark:text-slate-400">{enAttenteCount} paiement(s)</span>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                <ArrowUpIcon />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Remboursements / Échecs</p>
                <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{loading ? '...' : `${remboursements.toFixed(2)} €`}</p>
                <span className="text-sm text-slate-500 dark:text-slate-400">{remboursementsCount} transaction(s)</span>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400">
                <RefundIcon />
              </div>
            </div>
          </div>
        </section>

        {/* Weekly Chart */}
        <section className="mt-8 grid gap-6">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Revenus cette semaine</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Volume des transactions confirmées (€)</p>
            
            {loading ? (
              <div className="h-44 bg-slate-50 dark:bg-slate-700/50 rounded-3xl animate-pulse mt-6" />
            ) : (
              <div className="mt-6 flex gap-4 items-end h-52 border-b border-slate-200 dark:border-slate-700 pb-4 px-4 bg-slate-50 dark:bg-slate-700/30 rounded-3xl pt-8">
                {weeklyData.map((d, index) => {
                  const pct = Math.max(10, Math.min(100, (d.value / maxChartValue) * 100));
                  return (
                    <div 
                      key={d.day} 
                      className="flex-1 flex flex-col items-center justify-end gap-3 relative group"
                      onMouseEnter={() => setHoveredBar(index)}
                      onMouseLeave={() => setHoveredBar(null)}
                    >
                      {hoveredBar === index && (
                        <div className="absolute -top-12 bg-slate-900 dark:bg-slate-750 text-white text-xs rounded px-2 py-1 shadow-md z-10 font-bold">
                          {d.value.toFixed(2)} €
                        </div>
                      )}
                    <div className="flex h-40 items-end">
                      <div
                         className="w-7 rounded-full bg-emerald-500 hover:bg-emerald-600 transition-all duration-500"
                         style={{
                            height: `${pct}%`,
                            minHeight: "8px",
                         }}
                       />
                    </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{d.day}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm sm:max-w-xl">
            <div className="flex items-center gap-3">
              <SearchIcon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher par utilisateur, ID, méthode..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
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
              <div className="absolute right-0 z-10 mt-2 w-56 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 shadow-lg">
                {['Tous les statuts', 'Payé', 'En attente', 'Remboursé'].map(opt => (
                  <button
                    key={opt}
                    onClick={() => { setFilterStatut(opt); setFilterOpen(false); }}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm ${filterStatut === opt ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                  >
                    <span>{filterStatut === opt ? '✓' : ''}</span>
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <table className="min-w-full border-separate border-spacing-0 text-left">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  {['ID', 'Utilisateur', 'Type de paiement', 'Montant', 'Méthode', 'Date', 'Statut'].map(label => (
                    <th key={label} className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">#{p.id}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 font-semibold">{p.user_name || 'Inconnu'}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                      {p.subscription_id ? 'Abonnement' : 'Trajet libre'}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">{parseFloat(p.amount).toFixed(2)} €</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 capitalize">{p.method}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                      {new Date(p.created_at || p.paid_at).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-6 py-4">{renderBadge(p.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminPayments;
