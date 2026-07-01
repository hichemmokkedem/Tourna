import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

const PLAN_NAMES = {
  pay_per_min: { label: "Ã€ la minute", emoji: "âš¡" },
  ticket_1h:   { label: "Ticket 1h",   emoji: "ðŸŽ«" },
  pass_24h:    { label: "Pass 24h",     emoji: "ðŸŒž" },
  mensuel:     { label: "Pass Mensuel", emoji: "ðŸ—“ï¸" },
  annuel:      { label: "Pass Annuel",  emoji: "ðŸ†" },
};

const STATUS_MAP = {
  in_progress: { label: "En cours",    bg: "bg-emerald-100", text: "text-emerald-700" },
  completed:   { label: "TerminÃ©e",    bg: "bg-slate-100",   text: "text-slate-600" },
  cancelled:   { label: "AnnulÃ©e",     bg: "bg-rose-100",    text: "text-rose-600" },
  pending:     { label: "En attente",  bg: "bg-amber-100",   text: "text-amber-700" },
};

export default function MonCompte() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState("compte"); // "compte" | "reservations"
  const [payments, setPayments] = useState([]);
  const [rides, setRides] = useState([]);
  const [debtAmount, setDebtAmount] = useState(0);
  const [unpaidRides, setUnpaidRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ridesLoading, setRidesLoading] = useState(false);
  const [error, setError] = useState(null);

  // Confirmation modal
  const [confirmCancel, setConfirmCancel] = useState(null); // ride object
  const [cancelling, setCancelling] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [user, authLoading, navigate]);

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  // Fetch payments and debt status
  const fetchUserData = async () => {
    try {
      const [paymentsRes, debtRes] = await Promise.all([
        API.get("/payments/my-payments"),
        API.get("/payments/debt")
      ]);

      if (paymentsRes.data.success) setPayments(paymentsRes.data.payments);
      if (debtRes.data.success) {
        setDebtAmount(debtRes.data.debt);
        setUnpaidRides(debtRes.data.unpaidRides);
      }
    } catch {
      setError("Impossible de charger vos informations financiÃ¨res.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchUserData();
  }, [user]);

  // Fetch rides when tab changes
  useEffect(() => {
    if (tab !== "reservations" || !user) return;
    const fetchRides = async () => {
      setRidesLoading(true);
      try {
        const res = await API.get("/rides");
        if (res.data.success) setRides(res.data.rides);
      } catch {
        setError("Impossible de charger vos rÃ©servations.");
      } finally {
        setRidesLoading(false);
      }
    };
    fetchRides();
  }, [tab, user]);

  /* â”€â”€ Cancel ride â”€â”€ */
  const handleConfirmCancel = async () => {
    if (!confirmCancel) return;
    setCancelling(true);
    try {
      await API.patch(`/rides/${confirmCancel.id}/cancel`);
      setRides(prev =>
        prev.map(r => r.id === confirmCancel.id ? { ...r, status: "cancelled" } : r)
      );
      setToast({ msg: "RÃ©servation annulÃ©e avec succÃ¨s.", type: "success" });
    } catch (err) {
      setToast({ msg: err.response?.data?.message || "Erreur lors de l'annulation.", type: "error" });
    } finally {
      setCancelling(false);
      setConfirmCancel(null);
    }
  };

  const handlePayDebt = () => {
    navigate("/payment", { state: { isDebtPayment: true, debtAmount } });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Chargement de votre compteâ€¦</p>
        </div>
      </div>
    );
  }

  const activeSub = user?.activeSubscription;
  const activePlanInfo = activeSub
    ? PLAN_NAMES[activeSub.plan_type] || { label: activeSub.plan_type, emoji: "ðŸ“‹" }
    : null;

  const daysLeft = activeSub
    ? Math.max(0, Math.ceil((new Date(activeSub.end_date) - new Date()) / (1000 * 60 * 60 * 24)))
    : 0;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-5xl">

        {/* HEADER */}
        <div className="mb-8 flex items-center gap-4">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-2xl font-bold shadow">
            {user?.full_name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">{user?.full_name}</h1>
            <p className="text-slate-400">{user?.email}</p>
          </div>
        </div>

        {/* TABS */}
        <div className="flex rounded-xl bg-slate-200 p-1 mb-8 max-w-xs">
          {[
            { key: "compte",       label: "Mon compte" },
            { key: "reservations", label: "Mes rÃ©servations" },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all
                ${tab === t.key
                  ? "bg-white text-slate-900 shadow"
                  : "text-slate-500 hover:text-slate-700"
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl mb-6 text-sm">
            {error}
          </div>
        )}

        {/* â”€â”€ TAB: MON COMPTE â”€â”€ */}
        {tab === "compte" && (
          <div className="grid gap-8 md:grid-cols-3">

            {/* LEFT: SUBSCRIPTION & BALANCE STATUS */}
            <div className="md:col-span-1 space-y-6">
              
              {/* Wallet/Penalties status */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 mb-3">ðŸ’° Ã‰tat du Solde</h3>
                {debtAmount > 0 ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-red-50 border border-red-200 rounded-2xl">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-sm">âš ï¸</span>
                        </div>
                        <div>
                          <p className="text-xs text-red-500 font-bold uppercase tracking-wider">PÃ©nalitÃ©s impayÃ©es</p>
                          <p className="text-2xl font-black text-red-600">{debtAmount.toFixed(2)} â‚¬</p>
                        </div>
                      </div>
                      <div className="border-t border-red-100 pt-3 space-y-1">
                        {unpaidRides.map(r => (
                          <div key={r.id} className="flex justify-between text-xs text-red-500">
                            <span>Trajet #{r.id} â€” {r.vehicle_code}</span>
                            <span className="font-bold">{parseFloat(r.total_price).toFixed(2)} â‚¬</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                      ðŸš« Vous ne pouvez pas dÃ©verrouiller de vÃ©hicule ni acheter de ticket tant que vos dettes ne sont pas rÃ©glÃ©es.
                    </div>
                    <button
                      onClick={handlePayDebt}
                      className="w-full bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-100"
                    >
                      ðŸ’³ RÃ©gler mes dettes ({debtAmount.toFixed(2)} â‚¬{debtAmount < 0.50 ? " â†’ 0,50 â‚¬ min Stripe" : ""})
                    </button>
                  </div>
                ) : (
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-800">
                    <p className="text-xs font-semibold uppercase tracking-wider">Statut financier</p>
                    <p className="text-lg font-bold mt-1">âœ“ En rÃ¨gle</p>
                    <p className="text-xs text-emerald-600 mt-1">Aucune pÃ©nalitÃ© en attente de paiement.</p>
                  </div>
                )}
              </div>

              {/* Active Subscription */}
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-4">Abonnement Actif</h2>
                {activeSub && activePlanInfo ? (
                  <div className="bg-white rounded-3xl p-6 border-2 border-emerald-200 shadow-lg relative overflow-hidden">
                    <div className="absolute -top-4 -right-4 w-24 h-24 bg-emerald-100 rounded-full opacity-60" />
                    <span className="text-3xl">{activePlanInfo.emoji}</span>
                    <h3 className="text-xl font-extrabold text-slate-900 mt-3">{activePlanInfo.label}</h3>
                    <div className="mt-3 space-y-1.5 text-sm text-slate-500">
                      <p>âœ… DÃ©verrouillage gratuit</p>
                      <p>â± 30 min offertes / trajet</p>
                      <p className="text-emerald-600 font-semibold">{daysLeft} jour(s) restant(s)</p>
                      <p className="text-xs text-slate-400">
                        Expire le {new Date(activeSub.end_date).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                    <button
                      onClick={() => navigate("/vehicules")}
                      className="mt-5 w-full bg-emerald-500 text-white py-2.5 rounded-xl font-semibold hover:bg-emerald-600 transition text-sm"
                    >
                      ðŸš² Utiliser mon abonnement
                    </button>
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm text-center">
                    <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">ðŸš²</div>
                    <h3 className="text-base font-bold text-slate-900">Aucun abonnement</h3>
                    <p className="text-slate-400 text-sm mt-2 mb-5">
                      Souscrivez un pass pour profiter des dÃ©verrouillages gratuits.
                    </p>
                    <button
                      onClick={() => navigate("/abonnements")}
                      className="w-full bg-slate-900 text-white py-2.5 rounded-xl font-semibold hover:bg-slate-800 transition text-sm"
                    >
                      Voir les offres â†’
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: PAYMENT HISTORY */}
            <div className="md:col-span-2">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Historique des paiements</h2>
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                {payments.length === 0 ? (
                  <div className="p-10 text-center text-slate-400">
                    <p className="text-4xl mb-3">ðŸ§¾</p>
                    <p>Aucun historique de paiement disponible.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs uppercase tracking-wider">
                          <th className="p-4 font-medium">Date</th>
                          <th className="p-4 font-medium">DÃ©tail</th>
                          <th className="p-4 font-medium">Montant</th>
                          <th className="p-4 font-medium">Statut</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((p) => (
                          <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition text-sm">
                            <td className="p-4 text-slate-500">{new Date(p.created_at).toLocaleDateString("fr-FR")}</td>
                            <td className="p-4">
                              <span className="font-semibold text-slate-900">
                                {p.subscription_id ? "Abonnement" : "Trajet libre"}
                              </span>
                            </td>
                            <td className="p-4 font-bold text-slate-700">{p.amount} â‚¬</td>
                            <td className="p-4">
                              <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                                p.status === "completed" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                              }`}>
                                {p.status === "completed" ? "âœ“ PayÃ©" : "En attente"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* â”€â”€ TAB: MES RÃ‰SERVATIONS â”€â”€ */}
        {tab === "reservations" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Mes rÃ©servations</h2>
              <span className="text-sm text-slate-400">{rides.length} trajet(s)</span>
            </div>

            {ridesLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : rides.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-12 text-center text-slate-400">
                <p className="text-5xl mb-4">ðŸš²</p>
                <p className="text-base font-semibold text-slate-600">Aucun trajet effectuÃ©</p>
                <p className="text-sm mt-2 mb-6">Commencez Ã  explorer la ville avec Tourna !</p>
                <button
                  onClick={() => navigate("/vehicules")}
                  className="bg-emerald-500 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-emerald-600 transition text-sm"
                >
                  Trouver un vÃ©hicule â†’
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {rides.map(ride => {
                  const st = STATUS_MAP[ride.status] || { label: ride.status, bg: "bg-slate-100", text: "text-slate-600" };
                  const canCancel = ["in_progress", "pending"].includes(ride.status);
                  
                  // Check if this completed ride has a debt (is in unpaidRides list)
                  const isUnpaidDebt = unpaidRides.some(ur => ur.id === ride.id);

                  return (
                    <div
                      key={ride.id}
                      className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                    >
                      {/* Left info */}
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-2xl bg-emerald-50 flex items-center justify-center text-xl flex-shrink-0">
                          {ride.vehicle_type === "scooter" ? "ðŸ›µ" : ride.vehicle_type === "electric bicycle" ? "âš¡" : "ðŸš²"}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">
                            {ride.vehicle_code || "â€”"}
                            <span className="ml-2 text-xs font-normal text-slate-400 capitalize">{ride.vehicle_type}</span>
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">ðŸ“ {ride.station_name || "â€”"}</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            ðŸ—“ {ride.start_time ? new Date(ride.start_time).toLocaleString("fr-FR") : "â€”"}
                            {ride.end_time && (
                              <span> â†’ {new Date(ride.end_time).toLocaleString("fr-FR")}</span>
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Right actions */}
                      <div className="flex items-center gap-3 flex-shrink-0">
                        {ride.total_price != null && ride.status === "completed" && (
                          <span className="text-sm font-bold text-slate-700">
                            {parseFloat(ride.total_price).toFixed(2)} â‚¬
                          </span>
                        )}
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          isUnpaidDebt ? "bg-red-100 text-red-700" : st.bg} ${isUnpaidDebt ? "" : st.text}`}>
                          {isUnpaidDebt ? "Dette impayÃ©e" : st.label}
                        </span>
                        
                        {isUnpaidDebt && (
                          <button
                            onClick={handlePayDebt}
                            className="flex items-center gap-1 rounded-xl bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 transition"
                          >
                            Payer {parseFloat(ride.total_price).toFixed(2)} â‚¬
                          </button>
                        )}

                        {canCancel && (
                          <button
                            onClick={() => setConfirmCancel(ride)}
                            className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                            Annuler
                          </button>
                        )}
                        {ride.status === "in_progress" && (
                          <button
                            onClick={() => navigate("/trajet-en-cours")}
                            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 transition"
                          >
                            Voir le trajet â†’
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* â”€â”€ CONFIRM CANCEL MODAL â”€â”€ */}
      {confirmCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-rose-100 flex items-center justify-center mb-4">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Confirmer l'annulation</h3>
              <p className="text-sm text-slate-500 mb-1">
                Annuler le trajet avec{" "}
                <span className="font-semibold text-slate-700">{confirmCancel.vehicle_code}</span>
              </p>
              <p className="text-xs text-slate-400 mb-6">Cette action est irrÃ©versible.</p>
              <div className="flex w-full gap-3">
                <button
                  onClick={() => setConfirmCancel(null)}
                  disabled={cancelling}
                  className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition disabled:opacity-50"
                >
                  Retour
                </button>
                <button
                  onClick={handleConfirmCancel}
                  disabled={cancelling}
                  className="flex-1 rounded-2xl bg-rose-500 py-3 text-sm font-semibold text-white hover:bg-rose-600 transition disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {cancelling
                    ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Annulationâ€¦</>
                    : "Confirmer"
                  }
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* â”€â”€ TOAST â”€â”€ */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-4 rounded-3xl px-5 py-4 shadow-xl border
          ${toast.type === "error"
            ? "bg-rose-50 border-rose-200 text-rose-700"
            : "bg-white border-emerald-200 text-slate-700"
          }`}>
          <p className="text-sm font-medium">{toast.msg}</p>
          <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-700">âœ•</button>
        </div>
      )}
    </div>
  );
}

