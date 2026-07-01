import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import VehicleCard from "../components/Cards/VehicleCard";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const TYPE_LABELS = {
  scooter: "Scooters",
  bicycle: "Vélos",
  "electric bicycle": "Vélos Électriques",
};

function Vehicules() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const stationIdParam = searchParams.get("station");

  const [vehicles, setVehicles] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [stationFilter, setStationFilter] = useState(stationIdParam || "all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    // Sync stationFilter state with URL search param if it changes
    if (stationIdParam) {
      setStationFilter(stationIdParam);
    } else {
      setStationFilter("all");
    }
  }, [stationIdParam]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehiclesRes, stationsRes] = await Promise.all([
          API.get("/vehicles"),
          API.get("/stations")
        ]);

        if (vehiclesRes.data.success) {
          setVehicles(vehiclesRes.data.vehicles);
        }
        if (stationsRes.data.success) {
          setStations(stationsRes.data.stations);
        }
      } catch (err) {
        setError("Impossible de charger les véhicules.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Derive types from data
  const types = ["all", ...new Set(vehicles.map((v) => v.type))];

  const filtered = vehicles.filter((v) => {
    const matchSearch =
      v.code.toLowerCase().includes(search.toLowerCase()) ||
      v.type.toLowerCase().includes(search.toLowerCase()) ||
      (v.station_name || "").toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || v.type === typeFilter;
    const matchStation =
      stationFilter === "all" || String(v.station_id) === String(stationFilter);
    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "available" && v.status === "available") ||
      (statusFilter === "unavailable" && v.status !== "available");
    return matchSearch && matchType && matchStation && matchStatus;
  });

  const availableCount = vehicles.filter((v) => v.status === "available").length;

  const handleStationFilterChange = (val) => {
    setStationFilter(val);
    if (val === "all") {
      searchParams.delete("station");
    } else {
      searchParams.set("station", val);
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setStatusFilter("all");
    handleStationFilterChange("all");
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 px-6 py-10 transition-colors duration-300">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-slate-100">Nos Véhicules</h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">
              {loading ? "Chargement…" : `${availableCount} véhicule(s) disponible(s) en temps réel`}
            </p>
          </div>

          {/* Active subscription badge */}
          {user?.hasActiveSubscription && (
            <div className="inline-flex items-center gap-2 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-250 dark:border-emerald-900/50 px-4 py-2 rounded-full text-sm font-semibold transition-colors">
              ✅ Abonnement actif — déverrouillage inclus
            </div>
          )}
        </div>

        {/* FILTERS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-8">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Rechercher par code, type…"
            className="rounded-2xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 px-4 py-3 outline-none focus:border-emerald-500 transition"
          />

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-2xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 px-4 py-3 outline-none focus:border-emerald-500 transition"
          >
            <option value="all">Tous les types</option>
            {types.filter((t) => t !== "all").map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t] || t}</option>
            ))}
          </select>

          <select
            value={stationFilter}
            onChange={(e) => handleStationFilterChange(e.target.value)}
            className="rounded-2xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 px-4 py-3 outline-none focus:border-emerald-500 transition"
          >
            <option value="all">Toutes les stations</option>
            {stations.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-2xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 px-4 py-3 outline-none focus:border-emerald-500 transition"
          >
            <option value="all">Tous les statuts</option>
            <option value="available">Disponibles uniquement</option>
            <option value="unavailable">Indisponibles</option>
          </select>
        </div>



        {/* CONTENT */}
        {loading ? (
          <div className="flex justify-center items-center h-64 gap-4">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400">Chargement des véhicules…</p>
          </div>
        ) : error ? (
          <div className="text-center py-16 text-red-500">
            <p className="text-4xl mb-3">⚠️</p>
            <p>{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="text-5xl mb-4">🔍</p>
            <p className="font-medium text-slate-600">Aucun véhicule ne correspond à vos critères.</p>
            <button
              onClick={handleResetFilters}
              className="mt-4 text-emerald-600 font-semibold hover:underline"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((v) => (
              <VehicleCard
                key={v.id}
                id={v.id}
                title={`${TYPE_LABELS[v.type] || v.type} — ${v.code}`}
                price={parseFloat(v.price_hour).toFixed(2)}
                battery={v.bettery_level}
                station={v.station_name}
                available={v.status === "available"}
                status={v.status}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Vehicules;