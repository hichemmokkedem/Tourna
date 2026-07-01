import React, { useState, useEffect } from 'react';
import {
  CarIcon, ActivityIcon, ArrowUpRightIcon, CheckIcon, XIcon, ClockIcon,
  BikeIcon, UsersIcon, MapPinIcon, CalendarIcon, CreditCardIcon
} from './Icons';
import AdminSidebar from '../../components/AdminSidebar/AdminSidebar';
import { useSidebar } from '../../hooks/useSidebar';
import API from '../../api/axios';

const STATUS_ICON = {
  in_progress: { icon: <ClockIcon />, color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400', badge: 'En cours', badgeClass: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' },
  completed:   { icon: <CheckIcon />, color: 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300',    badge: 'TerminÃ©e', badgeClass: 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300' },
  cancelled:   { icon: <XIcon />,     color: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',      badge: 'AnnulÃ©e',  badgeClass: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400' },
  pending:     { icon: <ClockIcon />, color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',    badge: 'En attente', badgeClass: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' },
};

const Skeleton = () => (
  <div className="h-8 w-24 bg-slate-200 rounded-full animate-pulse" />
);

const AdminDashboard = () => {
  const [collapsed] = useSidebar();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get('/admin/stats');
        if (res.data.success) setStats(res.data);
      } catch (err) {
        console.error('Dashboard stats error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const v = stats?.vehicles || {};
  const u = stats?.users || {};
  const r = stats?.reservations || {};
  const rev = stats?.revenue || {};
  const rides = stats?.recentRides || [];

  const usageRate = v.total ? Math.round(((v.rented || 0) / v.total) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <AdminSidebar activePage="dashboard" />

      <main className="min-h-screen transition-all duration-300 px-6 py-8" style={{ marginLeft: collapsed ? '72px' : '260px' }}>
        <header className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Tableau de bord</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Vue d'ensemble de la plateforme Tourna.</p>
        </header>

        {/* KPI CARDS */}
        <section className="grid gap-6 xl:grid-cols-3">
          <div className="flex items-start justify-between gap-4 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">VÃ©hicules totaux</h3>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{loading ? <Skeleton /> : v.total ?? 0}</p>
              <span className="text-sm text-slate-500 dark:text-slate-400">{v.available ?? 0} disponibles</span>
            </div>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"><BikeIcon /></div>
          </div>

          <div className="flex items-start justify-between gap-4 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">VÃ©hicules disponibles</h3>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{loading ? <Skeleton /> : v.available ?? 0}</p>
              <span className="text-sm text-slate-500 dark:text-slate-400">{v.maintenance ?? 0} en maintenance</span>
            </div>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"><ActivityIcon /></div>
          </div>

          <div className="flex items-start justify-between gap-4 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Locations actives</h3>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{loading ? <Skeleton /> : r.in_progress ?? 0}</p>
              <span className="text-sm text-slate-500 dark:text-slate-400">{r.completed ?? 0} terminÃ©es</span>
            </div>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"><CalendarIcon /></div>
          </div>

          <div className="flex items-start justify-between gap-4 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Utilisateurs</h3>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{loading ? <Skeleton /> : u.total ?? 0}</p>
              <span className="text-sm text-slate-500 dark:text-slate-400">{u.active ?? 0} actifs</span>
            </div>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"><UsersIcon /></div>
          </div>

          <div className="flex items-start justify-between gap-4 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Revenus totaux</h3>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
                {loading ? <Skeleton /> : `${parseFloat(rev.paid_revenue || 0).toFixed(2)} â‚¬`}
              </p>
              <span className="text-sm text-slate-500 dark:text-slate-400">paiements confirmÃ©s</span>
            </div>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"><CreditCardIcon /></div>
          </div>

          <div className="flex items-start justify-between gap-4 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Taux d'utilisation</h3>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{loading ? <Skeleton /> : `${usageRate} %`}</p>
              <span className="text-sm text-slate-500 dark:text-slate-400">{r.cancelled ?? 0} annulÃ©es</span>
            </div>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"><ArrowUpRightIcon /></div>
          </div>
        </section>

        {/* DETAILS GRID */}
        <section className="mt-8 grid gap-6 xl:grid-cols-3">
          {/* Ã‰tat des vÃ©hicules */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Ã‰tat des vÃ©hicules</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">RÃ©partition par statut</p>
            <div className="mt-6 space-y-5">
              {[
                { label: 'Disponible', count: v.available ?? 0, cls: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' },
                { label: 'En location', count: v.rented ?? 0, cls: 'bg-slate-100 dark:bg-slate-750 text-slate-700 dark:text-slate-300' },
                { label: 'Maintenance', count: v.maintenance ?? 0, cls: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400' },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between">
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${s.cls}`}>{s.label}</span>
                  <strong className="text-slate-900 dark:text-white">{loading ? 'â€¦' : s.count} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">vÃ©hicules</span></strong>
                </div>
              ))}
                <div className="mt-6 rounded-3xl border border-slate-200 dark:border-slate-700 p-4">
                  <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                    <span>Total Flotte</span>
                    <strong className="text-slate-900 dark:text-white">{loading ? 'â€¦' : v.total ?? 0} vÃ©hicules</strong>
                  </div>
                  {!loading && v.total > 0 && (
                    <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
                    <div className="h-full bg-emerald-500" style={{ width: `${Math.round(((v.available || 0) / v.total) * 100)}%` }} />
                    <div className="h-full bg-slate-400" style={{ width: `${Math.round(((v.rented || 0) / v.total) * 100)}%` }} />
                    <div className="h-full bg-rose-300" style={{ width: `${Math.round(((v.maintenance || 0) / v.total) * 100)}%` }} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RÃ©servations stats */}
          <div className="rounded-3xl border border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">RÃ©servations</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Distribution par statut</p>
            <div className="mt-6 space-y-4">
              {[
                { label: 'En cours', count: r.in_progress ?? 0, bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400' },
                { label: 'TerminÃ©es', count: r.completed ?? 0, bg: 'bg-slate-100 dark:bg-slate-700/50', text: 'text-slate-700 dark:text-slate-300' },
                { label: 'AnnulÃ©es', count: r.cancelled ?? 0, bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600 dark:text-rose-400' },
              ].map(s => (
                <div key={s.label} className={`flex items-center justify-between gap-4 rounded-2xl ${s.bg} p-3`}>
                  <span className={`text-sm font-semibold ${s.text}`}>{s.label}</span>
                  <strong className={`text-xl font-bold ${s.text}`}>{loading ? 'â€¦' : s.count}</strong>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 dark:bg-slate-700 p-3 border border-slate-200 dark:border-slate-600">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Total</span>
                <strong className="text-xl font-bold text-slate-900 dark:text-white">{loading ? 'â€¦' : r.total ?? 0}</strong>
              </div>
            </div>
          </div>

          {/* Utilisateurs */}
          <div className="rounded-3xl border border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Utilisateurs</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Comptes inscrits</p>
            <div className="mt-6 space-y-4">
              {[
                { label: 'Actifs', count: u.active ?? 0, bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400' },
                { label: 'Suspendus', count: u.suspended ?? 0, bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600 dark:text-rose-400' },
              ].map(s => (
                <div key={s.label} className={`flex items-center justify-between gap-4 rounded-2xl ${s.bg} p-3`}>
                  <span className={`text-sm font-semibold ${s.text}`}>{s.label}</span>
                  <strong className={`text-xl font-bold ${s.text}`}>{loading ? 'â€¦' : s.count}</strong>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 dark:bg-slate-700 p-3 border border-slate-200 dark:border-slate-600">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Total inscrits</span>
                <strong className="text-xl font-bold text-slate-900 dark:text-white">{loading ? 'â€¦' : u.total ?? 0}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* RECENT ACTIVITIES */}
          <section className="mt-8 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Locations rÃ©centes</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">DerniÃ¨res activitÃ©s de location</p>
          <div className="mt-6 space-y-4">
            {loading ? (
              [1,2,3].map(i => (
                <div key={i} className="h-16 rounded-3xl bg-slate-100 dark:bg-slate-700 animate-pulse" />
              ))
            ) : rides.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <p className="text-3xl mb-2">ðŸ“‹</p>
                <p>Aucune activitÃ© rÃ©cente.</p>
              </div>
            ) : rides.map(ride => {
              const s = STATUS_ICON[ride.status] || STATUS_ICON.pending;
              return (
                <div key={ride.id} className="flex flex-col gap-4 rounded-3xl border border-slate-200 dark:border-slate-700 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-3xl ${s.color} flex-shrink-0`}>
                    {s.icon}
                  </div>
                  <div className="space-y-1 flex-1">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {ride.user_name} <span className="font-normal text-slate-500 dark:text-slate-400">â€” {ride.vehicle_code}</span>
                    </h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <MapPinIcon /> {ride.station_name} â€” {ride.start_time ? new Date(ride.start_time).toLocaleString('fr-FR') : 'â€”'}
                    </p>
                  </div>
                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <strong className="text-base font-bold text-slate-900 dark:text-white">
                      {ride.total_price != null ? `${parseFloat(ride.total_price).toFixed(2)} â‚¬` : 'â€”'}
                    </strong>
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${s.badgeClass}`}>{s.badge}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;

