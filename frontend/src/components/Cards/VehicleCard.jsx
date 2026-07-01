import { useNavigate } from "react-router-dom";

const typeIcon = {
  scooter: "🛵",
  bicycle: "🚲",
  "electric bicycle": "⚡🚲",
};

function VehicleCard({ id, title, price, battery, station, available, status }) {
  const navigate = useNavigate();

  const batteryColor =
    battery >= 70 ? "bg-emerald-500" : battery >= 30 ? "bg-amber-400" : "bg-red-500";

  const statusConfig = {
    available: { label: "Disponible", bg: "bg-emerald-100", text: "text-emerald-700", dot: "bg-emerald-500" },
    reserved: { label: "Réservé", bg: "bg-amber-100", text: "text-amber-700", dot: "bg-amber-400" },
    "Under Maintenance": { label: "Maintenance", bg: "bg-red-100", text: "text-red-600", dot: "bg-red-500" },
  };

  const s = statusConfig[status] || statusConfig["available"];

  // Detect type from title (fallback)
  const detectedType = Object.keys(typeIcon).find((t) =>
    title.toLowerCase().includes(t)
  );
  const icon = typeIcon[detectedType] || "🚲";

  return (
    <div
      className={`rounded-3xl overflow-hidden bg-white dark:bg-slate-900 shadow-md border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl
        ${available ? "border-slate-100 dark:border-slate-800" : "border-slate-200 dark:border-slate-850 opacity-80"}`}
    >
      {/* IMAGE / ICON AREA */}
      <div className="bg-gradient-to-br from-slate-50 to-emerald-50 dark:from-slate-800 dark:to-emerald-950/20 h-44 flex items-center justify-center relative">
        <span className="text-7xl">{icon}</span>

        {/* STATUS BADGE */}
        <span className={`absolute top-3 right-3 flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${s.bg} ${s.text} dark:bg-slate-950/50`}>
          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`}></span>
          {s.label}
        </span>
      </div>

      {/* CONTENT */}
      <div className="p-5">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">{title}</h3>

        {/* Station */}
        {station && (
          <p className="text-xs text-slate-400 dark:text-slate-450 mt-0.5 flex items-center gap-1">
            📍 {station}
          </p>
        )}

        {/* Battery */}
        {battery !== undefined && (
          <div className="mt-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-400 dark:text-slate-450">🔋 Batterie</span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{battery}%</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-all ${batteryColor}`}
                style={{ width: `${battery}%` }}
              />
            </div>
          </div>
        )}

        {/* Price */}
        <div className="mt-4 flex items-center justify-between">
          <div>
            <span className="text-sm font-extrabold text-emerald-500 block">Dès 3,00 € ou Pass</span>
          </div>

          <button
            onClick={() => navigate(`/vehicules/${id}`)}
            className={`rounded-2xl px-5 py-2 text-sm font-semibold transition
              ${available
                ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm shadow-emerald-200 dark:shadow-none"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed"
              }`}
            disabled={!available && status === "Under Maintenance"}
          >
            {available ? "Détails" : "Voir quand même"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default VehicleCard;