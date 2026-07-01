import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

const typeIcon = {
  scooter: "🛵",
  bicycle: "🚲",
  "electric bicycle": "⚡🚲",
};

const statusStyle = {
  available: "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400",
  reserved: "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400",
  "Under Maintenance": "bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400",
};

const statusLabel = {
  available: "Disponible",
  reserved: "En cours d'utilisation",
  "Under Maintenance": "En maintenance",
};

export default function VehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [debtModal, setDebtModal] = useState(null); // { amount, message }

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        const res = await API.get(`/vehicles/${id}`);
        if (res.data.success) {
          setVehicle(res.data.vehicle);
        } else {
          setError("Véhicule introuvable.");
        }
      } catch {
        setError("Impossible de charger les données du véhicule.");
      } finally {
        setLoading(false);
      }
    };
    fetchVehicle();
  }, [id]);

  const showToast = (msg, isError = false) => {
    setToastMsg({ msg, isError });
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleUnlock = async () => {
    if (!user) {
      navigate("/login", { state: { from: `/vehicules/${id}` } });
      return;
    }
    setActionLoading(true);
    try {
      const res = await API.post("/rides/unlock", { vehicle_id: Number(id) });
      if (res.data.success) {
        navigate("/trajet-en-cours", { state: { ride: res.data.ride } });
      }
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message || "Impossible de déverrouiller.";
      // 403 with debt info → show blocking modal
      if (status === 403 && message.toLowerCase().includes("dette")) {
        // Extract amount from message like "...dette impayée de 0.30 €..."
        const match = message.match(/([\d.,]+)\s*€/);
        const amount = match ? parseFloat(match[1].replace(",", ".")) : null;
        setDebtModal({ amount, message });
      } else {
        showToast(message, true);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const batteryColor =
    vehicle?.bettery_level >= 70
      ? "text-emerald-500"
      : vehicle?.bettery_level >= 30
      ? "text-amber-500"
      : "text-red-500";

  const batteryBarColor =
    vehicle?.bettery_level >= 70
      ? "bg-emerald-500"
      : vehicle?.bettery_level >= 30
      ? "bg-amber-400"
      : "bg-red-500";

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 dark:text-slate-400">Chargement du véhicule…</p>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center flex-col gap-4 px-6 transition-colors">
        <span className="text-5xl">🚫</span>
        <p className="text-slate-600 dark:text-slate-400 text-center">{error || "Véhicule introuvable."}</p>
        <button
          onClick={() => navigate("/vehicules")}
          className="mt-2 text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
        >
          ← Retour aux véhicules
        </button>
      </div>
    );
  }

  const hasActiveSub = user?.hasActiveSubscription;
  const isAvailable = vehicle.status === "available";

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 px-6 py-8 transition-colors duration-300">

      {/* ── DEBT BLOCKING MODAL ── */}
      {debtModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 px-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden">
            {/* Red header */}
            <div className="bg-gradient-to-r from-red-500 to-rose-600 px-6 py-5 text-white text-center">
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-3xl">🚨</span>
              </div>
              <h2 className="text-lg font-extrabold">Déverrouillage bloqué</h2>
              <p className="text-red-100 text-xs mt-1">Pénalité de trajet non réglée</p>
            </div>

            {/* Body */}
            <div className="p-6 text-center">
              {debtModal.amount !== null && (
                <div className="inline-flex items-center gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-2xl px-5 py-3 mb-4">
                  <span className="text-2xl font-black">{debtModal.amount.toFixed(2)} €</span>
                  <span className="text-sm font-medium">de dettes impayées</span>
                </div>
              )}

              <p className="text-slate-600 dark:text-slate-400 text-sm mb-2">
                Vous avez des pénalités de trajet en attente. Vous devez les régler avant de pouvoir déverrouiller un nouveau véhicule.
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">
                Le paiement est sécurisé via Stripe. Un minimum de 0,50 € s'applique.
              </p>

              {/* Actions */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    setDebtModal(null);
                    navigate("/payment", {
                      state: {
                        isDebtPayment: true,
                        debtAmount: debtModal.amount,
                      },
                    });
                  }}
                  className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-2xl font-bold text-sm transition shadow-lg shadow-red-100"
                >
                  💳 Régler maintenant{debtModal.amount !== null ? ` (${Math.max(debtModal.amount, 0.50).toFixed(2)} €)` : ""}
                </button>
                <button
                  onClick={() => {
                    setDebtModal(null);
                    navigate("/mon-compte");
                  }}
                  className="w-full border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 py-3 rounded-2xl font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  Voir mon compte
                </button>
                <button
                  onClick={() => setDebtModal(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 transition"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST (generic errors only) */}
      {toastMsg && (
        <div
          className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-medium transition-all
            ${toastMsg.isError ? "bg-red-500" : "bg-emerald-500"}`}
        >
          {toastMsg.msg}
        </div>
      )}

      {/* BACK */}
      <button
        onClick={() => navigate("/vehicules")}
        className="text-sm text-slate-500 dark:text-slate-400 mb-6 hover:text-emerald-500 dark:hover:text-emerald-400 flex items-center gap-1 transition-colors"
      >
        ← Retour aux véhicules
      </button>

      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-start">

        {/* LEFT — VEHICLE VISUAL */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center gap-6 transition-colors">
          <div className="w-full h-64 flex items-center justify-center bg-gradient-to-br from-slate-50 to-emerald-50 dark:from-slate-800 dark:to-emerald-950/20 rounded-2xl">
            <span className="text-[120px]">{typeIcon[vehicle.type] || "🚲"}</span>
          </div>

          {/* Battery bar */}
          <div className="w-full">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-slate-500 dark:text-slate-400">🔋 Batterie</span>
              <span className={`text-sm font-bold ${batteryColor}`}>
                {vehicle.bettery_level}%
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full transition-all ${batteryBarColor}`}
                style={{ width: `${vehicle.bettery_level}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-100 dark:bg-slate-800 rounded-xl px-5 py-2 text-slate-500 dark:text-slate-400 text-sm font-mono transition-colors">
            Code : <span className="font-bold text-slate-800 dark:text-slate-200">{vehicle.code}</span>
          </div>
        </div>

        {/* RIGHT — DETAILS */}
        <div className="flex flex-col gap-5">

          {/* TITLE + STATUS */}
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {vehicle.type.charAt(0).toUpperCase() + vehicle.type.slice(1)}
            </h1>
            <span className={`text-xs px-3 py-1 rounded-full font-semibold ${statusStyle[vehicle.status] || "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}>
              {statusLabel[vehicle.status] || vehicle.status}
            </span>
          </div>

          {/* INFO GRID */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: "⚡", label: "Autonomie", value: `${vehicle.autonomy} km` },
              { icon: "📍", label: "Station", value: vehicle.station_name || "—" },
              { icon: "🏷️", label: "Type", value: vehicle.type },
              { icon: "🛡️", label: "Assurance", value: "Incluse" },
            ].map((item) => (
              <div key={item.label} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 transition-colors">
                <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">{item.icon} {item.label}</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 truncate capitalize">{item.value}</p>
              </div>
            ))}
          </div>

          {/* PRICING BOX */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 transition-colors">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-3">💰 Tarification</h3>
            {hasActiveSub ? (
              <div className="flex items-center gap-3">
                <span className="text-emerald-500 text-xl">✅</span>
                <div>
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400 text-sm">
                    Inclus dans votre Pass actif
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    Déverrouillage gratuit — minutes incluses selon votre forfait
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                  <span>⚡ Tarif minute (sans abonnement)</span>
                  <span>{(parseFloat(vehicle.price_hour) / 60).toFixed(3)} €/min</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 px-1">
                  💡 **Plafond Intelligent** : Votre tarif minute est plafonné à 3,00 € pour la première heure de trajet !
                </p>
                {[
                  { icon: "🎫", label: "Ticket 1 Heure", price: "3,00 €" },
                  { icon: "🌞", label: "Pass 24h", price: "9,90 €" },
                  { icon: "🗓️", label: "Pass Mensuel", price: "24,90 €" },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between text-slate-600 dark:text-slate-400 px-1">
                    <span>{item.icon} {item.label}</span>
                    <span className="font-bold text-slate-900 dark:text-slate-200">{item.price}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col gap-3">
            {!isAvailable ? (
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-center transition-colors">
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  {vehicle.status === "Under Maintenance"
                    ? "🔧 Ce véhicule est actuellement en maintenance."
                    : "🚲 Ce véhicule est actuellement en cours d'utilisation."}
                </p>
                <button
                  onClick={() => navigate("/vehicules")}
                  className="mt-3 text-emerald-600 dark:text-emerald-400 font-semibold text-sm hover:underline"
                >
                  Voir d'autres véhicules →
                </button>
              </div>
            ) : !user ? (
              <button
                onClick={() => navigate("/login", { state: { from: `/vehicules/${id}` } })}
                className="bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg transition shadow-lg shadow-emerald-200 dark:shadow-none"
              >
                Se connecter pour déverrouiller 🔒
              </button>
            ) : hasActiveSub ? (
              <button
                onClick={handleUnlock}
                disabled={actionLoading}
                className="bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg transition shadow-lg shadow-emerald-200 dark:shadow-none disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {actionLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                    Déverrouillage…
                  </>
                ) : "🔓 Déverrouiller ce véhicule"}
              </button>
            ) : (
              <>
                <button
                  onClick={handleUnlock}
                  disabled={actionLoading}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg transition shadow-lg shadow-emerald-200 dark:shadow-none disabled:opacity-60 flex items-center justify-center gap-2 mb-2"
                >
                  {actionLoading ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                      Déverrouillage…
                    </>
                  ) : "🔓 Déverrouiller à la minute"}
                </button>
                <p className="text-center text-xs text-slate-500 dark:text-slate-400 mb-3">
                  Plafond à 3,00 € pour la première heure active.
                </p>

                <button
                  onClick={() => navigate("/abonnements")}
                  className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white py-4 rounded-2xl font-bold text-lg transition shadow-lg shadow-slate-200 dark:shadow-none"
                >
                  🎫 Ou Acheter un Pass (Plus économique)
                </button>
              </>
            )}

            {/* If active sub → show sub details */}
            {hasActiveSub && user?.activeSubscription && (
              <p className="text-center text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                ✅ {user.activeSubscription.plan_type === "ticket_1h" ? "Ticket 1h" :
                   user.activeSubscription.plan_type === "pass_24h" ? "Pass 24h" :
                   user.activeSubscription.plan_type === "mensuel" ? "Pass Mensuel" : "Pass Annuel"} actif
                {" — "}expire le {new Date(user.activeSubscription.end_date).toLocaleString("fr-FR")}
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}