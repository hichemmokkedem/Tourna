import React, { useState, useEffect } from 'react';
import {
  EditIcon, TrashIcon, SearchIcon, ChevronDownIcon, BatteryIcon, PlusIcon, XIcon,
  MapPinIcon, BikeIcon
} from '../AdminDashboard/Icons';
import AdminSidebar from '../../components/AdminSidebar/AdminSidebar';
import { useSidebar } from '../../hooks/useSidebar';
import API from '../../api/axios';

const AdminVehicules = () => {
  const [collapsed] = useSidebar();
  const [vehicles, setVehicles] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editVehicle, setEditVehicle] = useState(null);
  const [toast, setToast] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterValue, setFilterValue] = useState('Tous les status');
  const [searchTerm, setSearchTerm] = useState('');

  const [newVehicle, setNewVehicle] = useState({
    code: '',
    type: 'electric bicycle',
    price_hour: '',
    autonomy: '',
    station_id: '',
    bettery_level: 100,
    status: 'available',
    latitude: 0,
    longitude: 0
  });

  // Fetch Vehicles and Stations
  const fetchData = async () => {
    try {
      setLoading(true);
      const [vehiclesRes, stationsRes] = await Promise.all([
        API.get('/admin/vehicles'),
        API.get('/stations') // Gets active stations
      ]);

      setVehicles(vehiclesRes.data || []);
      const activeStations = stationsRes.data.stations || [];
      setStations(activeStations);

      // Set default station for new vehicle form if stations exist
      if (activeStations.length > 0) {
        setNewVehicle(prev => ({ ...prev, station_id: activeStations[0].id }));
      }
    } catch (error) {
      console.error('Error fetching admin vehicles data:', error);
      setToast({ type: 'error', text: 'Erreur lors du chargement des donnÃ©es' });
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

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    if (!newVehicle.code || !newVehicle.price_hour || !newVehicle.autonomy || !newVehicle.station_id) {
      setToast({ type: 'error', text: 'Veuillez remplir tous les champs obligatoires' });
      return;
    }

    try {
      const payload = {
        code: newVehicle.code,
        type: newVehicle.type,
        price_hour: parseFloat(newVehicle.price_hour),
        autonomy: parseFloat(newVehicle.autonomy),
        station_id: parseInt(newVehicle.station_id),
        bettery_level: parseInt(newVehicle.bettery_level),
        status: newVehicle.status,
        latitude: parseFloat(newVehicle.latitude || 0),
        longitude: parseFloat(newVehicle.longitude || 0)
      };

      const res = await API.post('/admin/vehicles', payload);
      setToast({ type: 'success', text: res.data.message || 'VÃ©hicule ajoutÃ© avec succÃ¨s' });
      setIsModalOpen(false);
      // Reset form
      setNewVehicle({
        code: '',
        type: 'electric bicycle',
        price_hour: '',
        autonomy: '',
        station_id: stations[0]?.id || '',
        bettery_level: 100,
        status: 'available',
        latitude: 0,
        longitude: 0
      });
      fetchData();
    } catch (error) {
      console.error('Error adding vehicle:', error);
      setToast({ type: 'error', text: error.response?.data?.message || 'Erreur lors de l\'ajout du vÃ©hicule' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce vÃ©hicule ?')) return;
    try {
      const res = await API.delete(`/admin/vehicles/${id}`);
      setToast({ type: 'success', text: res.data.message || 'VÃ©hicule supprimÃ©' });
      fetchData();
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      setToast({ type: 'error', text: 'Erreur lors de la suppression' });
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        code: editVehicle.code,
        type: editVehicle.type,
        price_hour: parseFloat(editVehicle.price_hour),
        autonomy: parseFloat(editVehicle.autonomy),
        station_id: parseInt(editVehicle.station_id),
        bettery_level: parseInt(editVehicle.bettery_level),
        status: editVehicle.status,
        latitude: parseFloat(editVehicle.latitude || 0),
        longitude: parseFloat(editVehicle.longitude || 0)
      };

      const res = await API.put(`/admin/vehicles/${editVehicle.id}`, payload);
      setToast({ type: 'success', text: res.data.message || 'VÃ©hicule mis Ã  jour avec succÃ¨s' });
      setEditVehicle(null);
      fetchData();
    } catch (error) {
      console.error('Error updating vehicle:', error);
      setToast({ type: 'error', text: error.response?.data?.message || 'Erreur lors de la mise Ã  jour' });
    }
  };

  const statusMapBackToFront = (status) => {
    if (status === 'available') return 'Disponible';
    if (status === 'reserved') return 'LouÃ©';
    if (status === 'Under Maintenance') return 'Indisponible';
    return status;
  };

  const typeMapBackToFront = (type) => {
    if (type === 'scooter') return 'Scooter Ã©lectrique';
    if (type === 'bicycle') return 'VÃ©lo Classique';
    if (type === 'electric bicycle') return 'VÃ©lo Ã©lectrique';
    return type;
  };

  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = v.code.toLowerCase().includes(searchTerm.toLowerCase()) || v.id.toString().includes(searchTerm);
    const mappedStatus = statusMapBackToFront(v.status);
    const matchesFilter = filterValue === 'Tous les status' || mappedStatus === filterValue;
    return matchesSearch && matchesFilter;
  });

  const renderStatusBadge = (status) => {
    const label = statusMapBackToFront(status);
    const classes = label === 'Disponible'
      ? 'bg-emerald-100 text-emerald-700'
      : label === 'LouÃ©'
        ? 'bg-slate-100 text-slate-700'
        : 'bg-rose-100 text-rose-700';
    return <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${classes}`}>{label}</span>;
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <AdminSidebar activePage="vehicules" />

      <main className="min-h-screen transition-all duration-300 px-6 py-8" style={{ marginLeft: collapsed ? '72px' : '260px' }}>
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">VÃ©hicules</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">GÃ©rez les vÃ©hicules de la flotte Tourna.</p>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-3xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            onClick={() => setIsModalOpen(true)}
          >
            <PlusIcon /> Ajouter un vÃ©hicule
          </button>
        </header>

        {/* stats section */}
        <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <BikeIcon />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{loading ? '...' : vehicles.length}</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <BatteryIcon />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Disponibles</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{loading ? '...' : vehicles.filter(v => v.status === 'available').length}</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                <MapPinIcon />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">LouÃ©s</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{loading ? '...' : vehicles.filter(v => v.status === 'reserved').length}</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                <EditIcon />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Maintenance</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{loading ? '...' : vehicles.filter(v => v.status === 'Under Maintenance').length}</p>
              </div>
            </div>
          </div>
        </section>

        {/* search and filters */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <SearchIcon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher un vÃ©hicule (code ou ID) ..."
                className="w-full border-none bg-transparent text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="inline-flex items-center gap-2 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 shadow-sm"
            >
              {filterValue}
              <ChevronDownIcon />
            </button>
            {filterOpen && (
              <div className="absolute right-0 z-10 mt-2 w-60 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 shadow-lg">
                {['Tous les status', 'Disponible', 'LouÃ©', 'Indisponible'].map(opt => (
                  <button
                    key={opt}
                    onClick={() => { setFilterValue(opt); setFilterOpen(false); }}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm ${filterValue === opt ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                  >
                    <span>{filterValue === opt ? 'âœ“' : ''}</span>{opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* table list */}
        <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <table className="min-w-full border-separate border-spacing-0 text-left">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  {['ID', 'Code', 'Type', 'Prix/h', 'Batterie', 'Autonomie', 'Station', 'Ã‰tat', 'Actions'].map(header => (
                    <th key={header} className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map(v => (
                  <tr key={v.id} className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">#{v.id}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 font-semibold">{v.code}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{typeMapBackToFront(v.type)}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 font-bold">{parseFloat(v.price_hour).toFixed(2)} â‚¬</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-2.5 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-600">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${v.bettery_level}%` }} />
                        </div>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">{v.bettery_level}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{v.autonomy} km</td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{v.station_name || 'Inconnue'}</td>
                    <td className="px-6 py-4">{renderStatusBadge(v.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-600"
                          onClick={() => setEditVehicle({ ...v })}
                        >
                          <EditIcon />
                        </button>
                        <button
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                          onClick={() => handleDelete(v.id)}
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

        {/* Modal Add / Edit */}
        {(isModalOpen || editVehicle) && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 px-4 py-8">
            <div className="w-full max-w-3xl rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-2xl overflow-y-auto max-h-full">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{isModalOpen ? 'Ajouter un vÃ©hicule' : 'Modifier le vÃ©hicule'}</h2>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-600"
                  onClick={() => { setIsModalOpen(false); setEditVehicle(null); }}
                >
                  <XIcon />
                </button>
              </div>

              <form onSubmit={isModalOpen ? handleAddVehicle : handleSaveEdit} className="space-y-5">
                <div className="grid gap-5 lg:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Code Unique du VÃ©hicule
                    <input
                      type="text"
                      value={isModalOpen ? newVehicle.code : editVehicle.code}
                      onChange={(e) => isModalOpen
                        ? setNewVehicle({ ...newVehicle, code: e.target.value })
                        : setEditVehicle({ ...editVehicle, code: e.target.value })}
                      required
                      placeholder="Ex: VELO-109"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Type
                    <div className="relative mt-1">
                      <select
                        value={isModalOpen ? newVehicle.type : editVehicle.type}
                        onChange={(e) => isModalOpen
                          ? setNewVehicle({ ...newVehicle, type: e.target.value })
                          : setEditVehicle({ ...editVehicle, type: e.target.value })}
                        className="w-full appearance-none rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-4 py-3 pr-10 text-sm text-slate-700 dark:text-white outline-none focus:border-emerald-500"
                      >
                        <option value="electric bicycle">VÃ©lo Ã©lectrique</option>
                        <option value="bicycle">VÃ©lo Classique</option>
                        <option value="scooter">Scooter Ã©lectrique</option>
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                    </div>
                  </label>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Prix par heure (â‚¬/h)
                    <input
                      type="number"
                      step="0.01"
                      value={isModalOpen ? newVehicle.price_hour : editVehicle.price_hour}
                      onChange={(e) => isModalOpen
                        ? setNewVehicle({ ...newVehicle, price_hour: e.target.value })
                        : setEditVehicle({ ...editVehicle, price_hour: e.target.value })}
                      required
                      placeholder="Ex: 2.50"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Autonomie (km)
                    <input
                      type="number"
                      value={isModalOpen ? newVehicle.autonomy : editVehicle.autonomy}
                      onChange={(e) => isModalOpen
                        ? setNewVehicle({ ...newVehicle, autonomy: e.target.value })
                        : setEditVehicle({ ...editVehicle, autonomy: e.target.value })}
                      required
                      placeholder="Ex: 45"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Station d'attache
                    <div className="relative mt-1">
                      <select
                        value={isModalOpen ? newVehicle.station_id : editVehicle.station_id}
                        onChange={(e) => isModalOpen
                          ? setNewVehicle({ ...newVehicle, station_id: e.target.value })
                          : setEditVehicle({ ...editVehicle, station_id: e.target.value })}
                        required
                        className="w-full appearance-none rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-4 py-3 pr-10 text-sm text-slate-700 dark:text-white outline-none focus:border-emerald-500"
                      >
                        {stations.map(st => (
                          <option key={st.id} value={st.id}>{st.name}</option>
                        ))}
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                    </div>
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Niveau de Batterie (%)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={isModalOpen ? newVehicle.bettery_level : editVehicle.bettery_level}
                      onChange={(e) => isModalOpen
                        ? setNewVehicle({ ...newVehicle, bettery_level: e.target.value })
                        : setEditVehicle({ ...editVehicle, bettery_level: e.target.value })}
                      required
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                </div>

                <div className="grid gap-5 lg:grid-cols-3">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Statut
                    <div className="relative mt-1">
                      <select
                        value={isModalOpen ? newVehicle.status : editVehicle.status}
                        onChange={(e) => isModalOpen
                          ? setNewVehicle({ ...newVehicle, status: e.target.value })
                          : setEditVehicle({ ...editVehicle, status: e.target.value })}
                        className="w-full appearance-none rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-4 py-3 pr-10 text-sm text-slate-700 dark:text-white outline-none focus:border-emerald-500"
                      >
                        <option value="available">Disponible</option>
                        <option value="reserved">LouÃ© / RÃ©servÃ©</option>
                        <option value="Under Maintenance">En Maintenance</option>
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                    </div>
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Latitude
                    <input
                      type="number"
                      step="0.000001"
                      value={isModalOpen ? newVehicle.latitude : editVehicle.latitude}
                      onChange={(e) => isModalOpen
                        ? setNewVehicle({ ...newVehicle, latitude: e.target.value })
                        : setEditVehicle({ ...editVehicle, latitude: e.target.value })}
                      placeholder="0.0"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    Longitude
                    <input
                      type="number"
                      step="0.000001"
                      value={isModalOpen ? newVehicle.longitude : editVehicle.longitude}
                      onChange={(e) => isModalOpen
                        ? setNewVehicle({ ...newVehicle, longitude: e.target.value })
                        : setEditVehicle({ ...editVehicle, longitude: e.target.value })}
                      placeholder="0.0"
                      className="w-full rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm outline-none focus:border-emerald-500 mt-1"
                    />
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    className="rounded-3xl border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-700 px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                    onClick={() => { setIsModalOpen(false); setEditVehicle(null); }}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="rounded-3xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    {isModalOpen ? 'Ajouter' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 right-6 z-50 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-4 shadow-xl">
            <div className="flex items-center justify-between gap-4">
              <p className={`text-sm ${toast.type === 'error' ? 'text-rose-600' : 'text-emerald-600'}`}>{toast.text}</p>
              <button className="text-slate-500 dark:text-slate-400 transition hover:text-slate-900 dark:hover:text-white" onClick={() => setToast(null)}><XIcon /></button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminVehicules;
