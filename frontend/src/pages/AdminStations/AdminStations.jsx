import React, { useState, useEffect } from 'react';
import {
  EditIcon, TrashIcon, SearchIcon, PlusIcon, XIcon
} from '../AdminDashboard/Icons';
import AdminSidebar from '../../components/AdminSidebar/AdminSidebar';
import { useSidebar } from '../../hooks/useSidebar';
import API from '../../api/axios';

const AdminStations = () => {
  const [collapsed] = useSidebar();
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editStation, setEditStation] = useState(null);
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [newStation, setNewStation] = useState({
    name: '', address: '', latitude: '', longitude: '', total_slots: '', is_active: 1
  });

  const fetchStations = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/stations');
      if (res.data.success) {
        setStations(res.data.stations || []);
      }
    } catch (error) {
      console.error('Error fetching admin stations:', error);
      setToast({ type: 'error', text: 'Erreur lors du chargement des stations' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStations();
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleAddStation = async (e) => {
    e.preventDefault();
    if (!newStation.name || !newStation.address || !newStation.total_slots) {
      setToast({ type: 'error', text: 'Veuillez remplir tous les champs obligatoires' });
      return;
    }

    try {
      const payload = {
        name: newStation.name,
        address: newStation.address,
        latitude: parseFloat(newStation.latitude || 0),
        longitude: parseFloat(newStation.longitude || 0),
        total_slots: parseInt(newStation.total_slots),
        is_active: parseInt(newStation.is_active)
      };

      const res = await API.post('/stations', payload);
      setToast({ type: 'success', text: res.data.message || 'Station ajoutée avec succès' });
      setIsModalOpen(false);
      setNewStation({ name: '', address: '', latitude: '', longitude: '', total_slots: '', is_active: 1 });
      fetchStations();
    } catch (error) {
      console.error('Error adding station:', error);
      setToast({ type: 'error', text: error.response?.data?.message || 'Erreur lors de l\'ajout de la station' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette station ?')) return;
    try {
      const res = await API.delete(`/stations/${id}`);
      setToast({ type: 'success', text: res.data.message || 'Station supprimée' });
      fetchStations();
    } catch (error) {
      console.error('Error deleting station:', error);
      setToast({ type: 'error', text: 'Erreur lors de la suppression' });
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: editStation.name,
        address: editStation.address,
        latitude: parseFloat(editStation.latitude || 0),
        longitude: parseFloat(editStation.longitude || 0),
        total_slots: parseInt(editStation.total_slots),
        is_active: parseInt(editStation.is_active)
      };

      const res = await API.put(`/stations/${editStation.id}`, payload);
      setToast({ type: 'success', text: res.data.message || 'Station mise à jour avec succès' });
      setEditStation(null);
      fetchStations();
    } catch (error) {
      console.error('Error updating station:', error);
      setToast({ type: 'error', text: error.response?.data?.message || 'Erreur lors de la mise à jour' });
    }
  };

  const filteredStations = stations.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.id.toString().includes(searchTerm) ||
    s.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <AdminSidebar activePage="stations" />

      <main className="min-h-screen transition-all duration-300 px-6 py-8" style={{ marginLeft: collapsed ? '72px' : '260px' }}>
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Stations</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Gérez les stations de vélos.</p>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-3xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            onClick={() => setIsModalOpen(true)}
          >
            <PlusIcon /> Ajouter une station
          </button>
        </header>

        <div className="mb-6 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <SearchIcon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher une station (nom, adresse, ID) ..."
              className="w-full border-none bg-transparent text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <table className="w-full border-separate border-spacing-0 text-left">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  {['ID', 'Nom', 'Adresse', 'Vélos Disponibles', 'Total Emplacements', 'Statut', 'Actions'].map(header => (
                    <th key={header} className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredStations.map(s => (
                  <tr key={s.id} className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">#{s.id}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 font-semibold">{s.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{s.address}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">
                      {s.available_vehicles || 0} / {s.total_vehicles || 0}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{s.total_slots}</td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-sm font-semibold ${s.is_active ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}>
                        {s.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-600"
                          onClick={() => setEditStation({ ...s })}
                        >
                          <EditIcon />
                        </button>
                        <button
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                          onClick={() => handleDelete(s.id)}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {(isModalOpen || editStation) && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 px-4 py-8">
            <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-2xl overflow-y-auto max-h-full">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{isModalOpen ? 'Ajouter une station' : 'Modifier la station'}</h2>
                </div>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-600"
                  onClick={() => { setIsModalOpen(false); setEditStation(null); }}
                >
                  <XIcon />
                </button>
              </div>

              <form onSubmit={isModalOpen ? handleAddStation : handleSaveEdit} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Nom de la station
                    <input
                      type="text"
                      value={isModalOpen ? newStation.name : editStation.name}
                      onChange={(e) => isModalOpen
                        ? setNewStation({ ...newStation, name: e.target.value })
                        : setEditStation({ ...editStation, name: e.target.value })}
                      required
                      placeholder="Ex: Bab Ezzouar"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Adresse
                    <input
                      type="text"
                      value={isModalOpen ? newStation.address : editStation.address}
                      onChange={(e) => isModalOpen
                        ? setNewStation({ ...newStation, address: e.target.value })
                        : setEditStation({ ...editStation, address: e.target.value })}
                      required
                      placeholder="Ex: Rue Didouche Mourad"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Latitude
                    <input
                      type="number"
                      step="0.000001"
                      value={isModalOpen ? newStation.latitude : editStation.latitude}
                      onChange={(e) => isModalOpen
                        ? setNewStation({ ...newStation, latitude: e.target.value })
                        : setEditStation({ ...editStation, latitude: e.target.value })}
                      placeholder="Ex: 36.7538"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Longitude
                    <input
                      type="number"
                      step="0.000001"
                      value={isModalOpen ? newStation.longitude : editStation.longitude}
                      onChange={(e) => isModalOpen
                        ? setNewStation({ ...newStation, longitude: e.target.value })
                        : setEditStation({ ...editStation, longitude: e.target.value })}
                      placeholder="Ex: 3.0588"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Nombre d'emplacements total
                    <input
                      type="number"
                      value={isModalOpen ? newStation.total_slots : editStation.total_slots}
                      onChange={(e) => isModalOpen
                        ? setNewStation({ ...newStation, total_slots: e.target.value })
                        : setEditStation({ ...editStation, total_slots: e.target.value })}
                      required
                      placeholder="Ex: 20"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Statut
                    <div className="relative mt-1">
                      <select
                        value={isModalOpen ? newStation.is_active : editStation.is_active}
                        onChange={(e) => isModalOpen
                          ? setNewStation({ ...newStation, is_active: parseInt(e.target.value) })
                          : setEditStation({ ...editStation, is_active: parseInt(e.target.value) })}
                        className="w-full appearance-none rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-4 py-3 pr-10 text-sm text-slate-700 dark:text-white outline-none focus:border-emerald-500"
                      >
                        <option value="1">Active</option>
                        <option value="0">Inactive</option>
                      </select>
                    </div>
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    className="rounded-3xl border border-slate-200 dark:border-slate-650 bg-slate-100 dark:bg-slate-700 px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                    onClick={() => { setIsModalOpen(false); setEditStation(null); }}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="rounded-3xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    {isModalOpen ? 'Ajouter la station' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 right-6 z-50 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-4 shadow-xl">
            <div className="flex items-center justify-between gap-4">
              <p className={`text-sm ${toast.type === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-450'}`}>{toast.text}</p>
              <button className="text-slate-500 dark:text-slate-400 transition hover:text-slate-900 dark:hover:text-white" onClick={() => setToast(null)}><XIcon /></button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminStations;
