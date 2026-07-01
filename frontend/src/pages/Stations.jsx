import "leaflet/dist/leaflet.css";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import API from "../api/axios";

// ── Fix default Leaflet icon paths ────────────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ── Custom SVG icons based on availability ────────────────────────────────────
const makeIcon = (color, count) =>
  L.divIcon({
    className: "",
    html: `
      <div style="
        background:${color};
        color:white;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        width:44px;height:44px;
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 4px 16px rgba(0,0,0,0.25);
        border:3px solid white;
        font-weight:900;font-size:14px;
      ">
        <span style="transform:rotate(45deg)">${count}</span>
      </div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 44],
    popupAnchor: [0, -48],
  });

const availableIcon = (n) => makeIcon("#10b981", n);   // emerald
const limitedIcon = (n) => makeIcon("#f59e0b", n);     // amber
const emptyIcon = (n) => makeIcon("#94a3b8", n);       // slate

function getIcon(available) {
  if (available >= 3) return availableIcon(available);
  if (available >= 1) return limitedIcon(available);
  return emptyIcon(0);
}

// ── Auto-fit map to all markers ────────────────────────────────────────────────
function FitBounds({ stations }) {
  const map = useMap();
  useEffect(() => {
    if (!stations.length) return;
    const bounds = L.latLngBounds(
      stations.map((s) => [parseFloat(s.latitude), parseFloat(s.longitude)])
    );
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [stations, map]);
  return null;
}

export default function Stations() {
  const navigate = useNavigate();
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const mapRef = useRef(null);

  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));

  useEffect(() => {
    const handleThemeChange = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    window.addEventListener("themechange", handleThemeChange);
    return () => window.removeEventListener("themechange", handleThemeChange);
  }, []);

  useEffect(() => {
    API.get("/stations")
      .then((res) => {
        if (res.data.success) {
          setStations(res.data.stations);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const flyToStation = (station) => {
    setSelected(station.id);
    if (mapRef.current) {
      mapRef.current.flyTo(
        [parseFloat(station.latitude), parseFloat(station.longitude)],
        16,
        { duration: 1.2 }
      );
    }
  };

  const center = [36.737232, 3.086472]; // Alger centre

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-96px)] w-full overflow-hidden bg-slate-50 dark:bg-slate-950 relative transition-colors duration-300">
      
      {/* SIDEBAR */}
      <div className="w-full lg:w-[400px] flex flex-col bg-white dark:bg-slate-900 shadow-2xl z-10 border-r border-slate-200 dark:border-slate-800 shrink-0 transition-colors duration-300">
        {/* HEADER */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900 transition-colors duration-300">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Carte des Stations</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                Actualisation en cours…
              </span>
            ) : (
              `${stations.length} stations • ${stations.reduce((a, s) => a + (Number(s.available_vehicles) || 0), 0)} disponibles`
            )}
          </p>
        </div>

        {/* COMPACT LEGEND */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/50 flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 transition-colors duration-300">
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200 dark:shadow-emerald-950"></span> 3+ Dispo</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-200 dark:shadow-amber-950"></span> 1-2 Dispo</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-400 shadow-sm shadow-slate-200 dark:shadow-slate-950"></span> Vide</div>
        </div>

        {/* STATION LIST */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 dark:bg-slate-900/40">
          {stations.map((station) => {
            const available = Number(station.available_vehicles) || 0;
            const total = Number(station.total_vehicles) || 0;
            const isSelected = selected === station.id;

            return (
              <button
                key={station.id}
                onClick={() => flyToStation(station)}
                className={`w-full text-left rounded-2xl p-4 border transition-all duration-200 
                  ${isSelected 
                    ? "border-emerald-400 dark:border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20 shadow-md shadow-emerald-100/50 dark:shadow-none" 
                    : "bg-white dark:bg-slate-800/45 border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm hover:shadow-md"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">{station.name}</p>
                    <p className="text-slate-400 dark:text-slate-400 text-xs mt-0.5 truncate">{station.address}</p>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border
                      ${available >= 3 ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50" :
                        available >= 1 ? "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/50" :
                        "bg-slate-50 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700/50"}`}
                  >
                    {available} dispo
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 transition-all duration-500
                      ${available >= 3 ? "bg-emerald-500" : available >= 1 ? "bg-amber-400" : "bg-slate-300 dark:bg-slate-600"}`}
                    style={{ width: total > 0 ? `${Math.min(100, (available / total) * 100)}%` : "0%" }}
                  />
                </div>
                <p className="text-slate-400 dark:text-slate-500 text-[10px] mt-1.5 font-semibold uppercase tracking-wider">{total} places totales</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* MAP */}
      <div className="flex-1 h-[50vh] lg:h-full relative z-0">
        <MapContainer
          center={center}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
          ref={mapRef}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url={isDark 
              ? "https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png" 
              : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"}
          />

          {!loading && <FitBounds stations={stations} />}

          {stations.map((station) => {
            const available = Number(station.available_vehicles) || 0;
            const total = Number(station.total_vehicles) || 0;

            return (
              <Marker
                key={station.id}
                position={[parseFloat(station.latitude), parseFloat(station.longitude)]}
                icon={getIcon(available)}
                eventHandlers={{ click: () => setSelected(station.id) }}
              >
                <Popup className="station-popup">
                  <div style={{ minWidth: "220px", fontFamily: "sans-serif" }}>
                    <p style={{ fontWeight: "800", fontSize: "16px", color: "#0f172a", margin: "0 0 2px 0" }}>
                      {station.name}
                    </p>
                    <p style={{ color: "#64748b", fontSize: "12px", margin: "0 0 12px 0", lineHeight: "1.3" }}>
                      📍 {station.address}
                    </p>

                    <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                      <div style={{
                        background: available > 0 ? "#ecfdf5" : "#f1f5f9",
                        color: available > 0 ? "#059669" : "#94a3b8",
                        borderRadius: "12px", padding: "8px", flex: 1, textAlign: "center",
                        border: `1px solid ${available > 0 ? '#d1fae5' : '#e2e8f0'}`
                      }}>
                        <p style={{ fontWeight: "900", fontSize: "20px", margin: 0 }}>{available}</p>
                        <p style={{ fontSize: "10px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px", margin: "2px 0 0 0" }}>Dispo</p>
                      </div>
                      <div style={{
                        background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0",
                        padding: "8px", flex: 1, textAlign: "center"
                      }}>
                        <p style={{ fontWeight: "900", fontSize: "20px", color: "#334155", margin: 0 }}>{total}</p>
                        <p style={{ fontSize: "10px", fontWeight: "600", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", margin: "2px 0 0 0" }}>Total</p>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/vehicules?station=${station.id}`)}
                      style={{
                        width: "100%", background: available > 0 ? "#10b981" : "#cbd5e1",
                        color: "white", border: "none", borderRadius: "12px",
                        padding: "10px", fontWeight: "700", fontSize: "13px",
                        cursor: available > 0 ? "pointer" : "default",
                        boxShadow: available > 0 ? "0 4px 6px -1px rgba(16, 185, 129, 0.2)" : "none",
                        transition: "all 0.2s"
                      }}
                    >
                      {available > 0 ? "🚲 Voir les véhicules" : "Aucun véhicule"}
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

    </div>
  );
}