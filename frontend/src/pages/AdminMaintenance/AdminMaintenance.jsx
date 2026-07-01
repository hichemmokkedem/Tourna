import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar/AdminSidebar';
import { useSidebar } from '../../hooks/useSidebar';
import { SearchIcon, ChevronDownIcon, PlusIcon, XIcon, TrashIcon } from '../AdminDashboard/Icons';
import API from '../../api/axios';

const AdminMaintenance = () => {
  const [collapsed] = useSidebar();
  const [tasks, setTasks] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatut, setFilterStatut] = useState('Tous les statuts');
  const [filterOpen, setFilterOpen] = useState(false);

  const [newTask, setNewTask] = useState({
    vehicle_id: '',
    description: '',
    type: 'repair',
    priorite: 'haute',
    status: 'pending',
    scheduled_date: new Date().toISOString().split('T')[0]
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [maintenanceRes, vehiclesRes] = await Promise.all([
        API.get('/admin/maintenance'),
        API.get('/admin/vehicles')
      ]);

      setTasks(maintenanceRes.data || []);
      const activeVehicles = vehiclesRes.data || [];
      setVehicles(activeVehicles);
      
      if (activeVehicles.length > 0) {
        setNewTask(prev => ({ ...prev, vehicle_id: activeVehicles[0].id }));
      }
    } catch (error) {
      console.error('Error fetching admin maintenance data:', error);
      setToast({ type: 'error', text: 'Erreur lors du chargement des données' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.vehicle_id || !newTask.description || !newTask.scheduled_date) {
      setToast({ type: 'error', text: 'Veuillez remplir tous les champs obligatoires' });
      return;
    }

    try {
      const payload = {
        vehicle_id: parseInt(newTask.vehicle_id),
        description: newTask.description,
        type: newTask.type,
        priorite: newTask.priorite,
        status: newTask.status,
        scheduled_date: newTask.scheduled_date
      };

      const res = await API.post('/admin/maintenance', payload);
      setToast({ type: 'success', text: res.data.message || 'Tâche de maintenance planifiée avec succès' });
      setIsModalOpen(false);
      setNewTask({
        vehicle_id: vehicles[0]?.id || '',
        description: '',
        type: 'repair',
        priorite: 'haute',
        status: 'pending',
        scheduled_date: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (error) {
      console.error('Error planning maintenance:', error);
      setToast({ type: 'error', text: error.response?.data?.message || 'Erreur lors de la planification' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette tâche de maintenance ?')) return;
    try {
      const res = await API.delete(`/admin/maintenance/${id}`);
      setToast({ type: 'success', text: res.data.message || 'Tâche supprimée' });
      fetchData();
    } catch (error) {
      console.error('Error deleting maintenance task:', error);
      setToast({ type: 'error', text: 'Erreur lors de la suppression' });
    }
  };

  const priorityMapBackToFront = (p) => {
    if (p === 'haute') return 'Haute';
    if (p === 'urgent') return 'Urgent';
    if (p === 'base') return 'Basse';
    if (p === 'terminée') return 'Terminée';
    return p;
  };

  const statusMapBackToFront = (s) => {
    if (s === 'pending') return 'Planifiée';
    if (s === 'in progress') return 'En cours';
    if (s === 'completed') return 'Terminée';
    return s;
  };

  const typeMapBackToFront = (t) => {
    if (t === 'repair') return 'Réparation';
    if (t === 'cleaning') return 'Nettoyage';
    if (t === 'battery') return 'Batterie';
    if (t === 'other') return 'Autre';
    return t;
  };

  const filtered = tasks.filter(t => {
    const code = t.vehicle_code || '';
    const desc = t.description || '';
    const type = typeMapBackToFront(t.type) || '';
    
    const matchSearch = code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toString().includes(searchTerm) ||
      desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      type.toLowerCase().includes(searchTerm.toLowerCase());
    
    const mappedStatut = statusMapBackToFront(t.status);
    const matchFilter = filterStatut === 'Tous les statuts' || mappedStatut === filterStatut;
    return matchSearch && matchFilter;
  });

  const renderPriority = (p) => {
    const label = priorityMapBackToFront(p);
    const classes = label === 'Haute' || label === 'Urgent'
      ? 'bg-rose-100 text-rose-700'
      : label === 'Moyenne'
        ? 'bg-amber-100 text-amber-700'
        : 'bg-slate-100 text-slate-700';
    return <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${classes}`}>{label}</span>;
  };

  const renderStatut = (s) => {
    const label = statusMapBackToFront(s);
    const classes = label === 'En cours'
      ? 'bg-emerald-100 text-emerald-700'
      : label === 'Planifiée'
        ? 'bg-sky-100 text-sky-700'
        : 'bg-slate-100 text-slate-700';
    return <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold ${classes}`}>{label}</span>;
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <AdminSidebar activePage="maintenance" />

      <main className="min-h-screen transition-all duration-300 px-6 py-8" style={{ marginLeft: collapsed ? '72px' : '260px' }}>
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Maintenance</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Suivi de la maintenance des véhicules.</p>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-3xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            onClick={() => setIsModalOpen(true)}
          >
            <PlusIcon /> Planifier une maintenance
          </button>
        </header>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <SearchIcon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par véhicule, problème ou type..."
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
                {['Tous les statuts', 'En cours', 'Planifiée', 'Terminée'].map(opt => (
                  <button
                    key={opt}
                    onClick={() => { setFilterStatut(opt); setFilterOpen(false); }}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm ${filterStatut === opt ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-455' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                  >
                    <span>{filterStatut === opt ? '✓' : ''}</span>{opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <section className="overflow-x-auto rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <table className="min-w-full border-separate border-spacing-0 text-left">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  {['ID', 'Véhicule', 'Problème', 'Type', 'Priorité', 'Date Planifiée', 'Statut', 'Actions'].map(header => (
                    <th key={header} className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id} className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">#{t.id}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 font-semibold">{t.vehicle_code} ({t.vehicle_type})</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{t.description}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{typeMapBackToFront(t.type)}</td>
                    <td className="px-6 py-4">{renderPriority(t.priorite)}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                      {new Date(t.scheduled_date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4">{renderStatut(t.status)}</td>
                    <td className="px-6 py-4">
                      <button
                        className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                        onClick={() => handleDelete(t.id)}
                        title="Supprimer la tâche"
                      >
                        <TrashIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {isModalOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 px-4 py-8">
            <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-2xl overflow-y-auto max-h-full">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Planifier une maintenance</h2>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-600"
                  onClick={() => setIsModalOpen(false)}
                >
                  <XIcon />
                </button>
              </div>

              <form onSubmit={handleAddTask} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Sélectionner le véhicule
                    <div className="relative mt-1">
                      <select
                        value={newTask.vehicle_id}
                        onChange={(e) => setNewTask({ ...newTask, vehicle_id: e.target.value })}
                        required
                        className="w-full appearance-none rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-4 py-3 pr-10 text-sm text-slate-750 dark:text-white outline-none focus:border-emerald-500"
                      >
                        {vehicles.map(v => (
                          <option key={v.id} value={v.id}>{v.code} - {v.type}</option>
                        ))}
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                    </div>
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Type de problème
                    <div className="relative mt-1">
                      <select
                        value={newTask.type}
                        onChange={(e) => setNewTask({ ...newTask, type: e.target.value })}
                        className="w-full appearance-none rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-4 py-3 pr-10 text-sm text-slate-700 dark:text-white outline-none focus:border-emerald-500"
                      >
                        <option value="repair">Réparation générale</option>
                        <option value="cleaning">Nettoyage</option>
                        <option value="battery">Problème de Batterie</option>
                        <option value="other">Autre</option>
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                    </div>
                  </label>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Priorité
                    <div className="relative mt-1">
                      <select
                        value={newTask.priorite}
                        onChange={(e) => setNewTask({ ...newTask, priorite: e.target.value })}
                        className="w-full appearance-none rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-4 py-3 pr-10 text-sm text-slate-700 dark:text-white outline-none focus:border-emerald-500"
                      >
                        <option value="base">Basse</option>
                        <option value="haute">Haute</option>
                        <option value="urgent">Urgent</option>
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                    </div>
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Date prévue
                    <input
                      type="date"
                      value={newTask.scheduled_date}
                      onChange={(e) => setNewTask({ ...newTask, scheduled_date: e.target.value })}
                      required
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                </div>

               
                <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                  Description du problème / tâches à réaliser
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    required
                    placeholder="Ex: Remplacer le pneu arrière, câble de frein détendu..."
                    rows="3"
                    className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1 resize-none"
                  />
                </label>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    className="rounded-3xl border border-slate-200 dark:border-slate-650 bg-slate-100 dark:bg-slate-700 px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="rounded-3xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    Planifier
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 right-6 z-50 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-4 shadow-xl">
            <div className="flex items-center justify-between gap-4">
              <p className={`text-sm ${toast.type === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-455'}`}>{toast.text}</p>
              <button className="text-slate-500 dark:text-slate-400 transition hover:text-slate-900 dark:hover:text-white" onClick={() => setToast(null)}><XIcon /></button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminMaintenance;
