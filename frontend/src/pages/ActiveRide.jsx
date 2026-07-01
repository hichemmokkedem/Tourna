import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const typeIcon = { scooter: "ðŸ›µ", bicycle: "ðŸš²", "electric bicycle": "âš¡ðŸš²" };

const PLAN_LABELS = {
  ticket_1h: { label: "Ticket 1 Heure", color: "text-slate-700", included: 60 },
  pass_24h: { label: "Pass 24h", color: "text-sky-600", included: null },
  mensuel: { label: "Pass Mensuel", color: "text-emerald-600", included: null },
  annuel: { label: "Pass Annuel", color: "text-amber-600", included: null },
};

export default function ActiveRide() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [elapsed, setElapsed] = useState(0); // seconds elapsed since start
  const [ending, setEnding] = useState(false);
  const [endResult, setEndResult] = useState(null);
  const [toast, setToast] = useState(null);
  const [warned5, setWarned5] = useState(false);
  const [warned1, setWarned1] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const timerRef = useRef(null);

  // â”€â”€ Fetch active ride on mount â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  useEffect(() => {
    const fetchActiveRide = async () => {
      try {
        const res = await API.get("/rides/active");
        if (res.data.ride) {
          const r = res.data.ride;
          setRide(r);
          // Compute elapsed from server start_time to now
          const startedAt = new Date(r.start_time);
          const elapsedSec = Math.floor((Date.now() - startedAt.getTime()) / 1000);
          setElapsed(elapsedSec);
        } else {
          // No active ride â†’ go back
          navigate("/vehicules");
        }
      } catch {
        navigate("/vehicules");
      } finally {
        setLoading(false);
      }
    };
    fetchActiveRide();
  }, [navigate]);

  // â”€â”€ Live timer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  useEffect(() => {
    if (!ride) return;
    timerRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [ride]);

  // â”€â”€ Warnings for ticket_1h â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  useEffect(() => {
    if (!ride || ride.plan_type !== "ticket_1h") return;
    const allowedSec = 60 * 60; // 3600 s
    const remaining = allowedSec - elapsed;

    if (remaining <= 5 * 60 && remaining > 4 * 60 && !warned5) {
      setWarned5(true);
      showToast("âš ï¸ Il vous reste 5 minutes sur votre Ticket 1h !", "warning");
    }
    if (remaining <= 60 && remaining > 0 && !warned1) {
      setWarned1(true);
      showToast("ðŸš¨ DerniÃ¨re minute ! Terminez votre trajet pour Ã©viter les frais.", "danger");
    }
  }, [elapsed, ride, warned5, warned1]);

  const showToast = (msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 6000);
  };

  const formatTime = (totalSec) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60).toString().padStart(2, "0");
    const s = (totalSec % 60).toString().padStart(2, "0");
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  const handleEnd = async () => {
    if (!ride) return;
    setEnding(true);
    try {
      const res = await API.patch(`/rides/${ride.id}/end`, {});
      if (res.data.success) {
        clearInterval(timerRef.current);
        setEndResult(res.data);
        await refreshUser(); // refresh subscription status
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur lors de la fin du trajet.", "danger");
    } finally {
      setEnding(false);
    }
  };

  const handleCancel = async () => {
    if (!ride) return;
    setCancelling(true);
    try {
      await API.patch(`/rides/${ride.id}/cancel`);
      clearInterval(timerRef.current);
      await refreshUser();
      navigate("/vehicules");
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur lors de l'annulation.", "danger");
    } finally {
      setCancelling(false);
      setShowCancelConfirm(false);
    }
  };

  // â”€â”€ Compute display values â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const allowedSec = ride?.plan_type === "ticket_1h" ? 3600 : null;
  const remaining = allowedSec !== null ? Math.max(0, allowedSec - elapsed) : null;
  const isOvertime = allowedSec !== null && elapsed > allowedSec;
  const planInfo = ride ? (PLAN_LABELS[ride.plan_type] || { label: ride.plan_type, color: "text-slate-600" }) : null;
  const progressPct = allowedSec ? Math.min(100, (elapsed / allowedSec) * 100) : null;

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // â”€â”€ END RESULT SCREEN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (endResult) {
    const hasExtra = endResult.total_cost > 0;
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center px-6 py-12">
        <div className="max-w-sm w-full bg-white rounded-3xl shadow-2xl p-8 text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mb-1">Trajet terminÃ© !</h1>
          <p className="text-slate-400 text-sm mb-6">Merci d'avoir utilisÃ© Tourna ðŸŒ¿</p>

          <div className="bg-slate-50 rounded-2xl p-5 text-left space-y-3 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">DurÃ©e totale</span>
              <span className="font-bold text-slate-900">{endResult.duration_min} min</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Forfait utilisÃ©</span>
              <span className="font-semibold text-slate-700">{planInfo?.label}</span>
            </div>
            {hasExtra ? (
              <div className="flex justify-between text-sm border-t border-slate-200 pt-3">
                <span className="text-red-500 font-semibold">DÃ©passement facturÃ©</span>
                <span className="font-bold text-red-600">{endResult.total_cost.toFixed(2)} â‚¬</span>
              </div>
            ) : (
              <div className="flex justify-between text-sm border-t border-slate-200 pt-3">
                <span className="text-emerald-600 font-semibold">Inclus dans votre forfait</span>
                <span className="font-bold text-emerald-600">0,00 â‚¬</span>
              </div>
            )}
          </div>

          <button
            onClick={() => navigate("/vehicules")}
            className="w-full bg-emerald-500 text-white py-3.5 rounded-2xl font-bold hover:bg-emerald-600 transition"
          >
            Retour aux vÃ©hicules
          </button>
          <button
            onClick={() => navigate("/mon-compte")}
            className="w-full mt-2 text-slate-400 text-sm hover:text-slate-700 transition"
          >
            Voir mon historique â†’
          </button>
        </div>
      </div>
    );
  }

  // â”€â”€ ACTIVE RIDE SCREEN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  return (
    <div className="min-h-screen bg-slate-900 text-white px-6 py-10 flex flex-col items-center">
      {/* TOAST */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-medium max-w-xs
            ${toast.type === "danger" ? "bg-red-500" : toast.type === "warning" ? "bg-amber-500" : "bg-emerald-500"}`}
        >
          {toast.msg}
        </div>
      )}

      <div className="w-full max-w-md">
        {/* HEADER */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-3 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block"></span>
            Trajet en cours
          </div>
          <h1 className="text-3xl font-extrabold">
            {typeIcon[ride?.vehicle_type] || "ðŸš²"} {ride?.vehicle_code}
          </h1>
          <p className={`text-sm font-semibold mt-1 ${planInfo?.color || "text-slate-400"}`}>
            {planInfo?.label}
          </p>
        </div>

        {/* MAIN TIMER */}
        <div className="bg-slate-800 rounded-3xl p-8 mb-6 text-center shadow-xl border border-slate-700">
          <p className="text-slate-400 text-sm mb-2 uppercase tracking-widest">
            {allowedSec !== null ? (isOvertime ? "â° Temps dÃ©passÃ©" : "Temps restant") : "DurÃ©e du trajet"}
          </p>
          <div
            className={`text-7xl font-extrabold font-mono tracking-tight transition-colors
              ${allowedSec !== null
                ? isOvertime
                  ? "text-red-400"
                  : remaining < 300
                  ? "text-amber-400"
                  : "text-emerald-400"
                : "text-emerald-400"
              }`}
          >
            {allowedSec !== null ? formatTime(remaining) : formatTime(elapsed)}
          </div>
          {allowedSec !== null && (
            <p className="text-slate-500 text-xs mt-3">
              {isOvertime
                ? `DÃ©passement : ${formatTime(elapsed - allowedSec)}`
                : `Temps Ã©coulÃ© : ${formatTime(elapsed)}`}
            </p>
          )}
        </div>

        {/* PROGRESS BAR (ticket_1h only) */}
        {progressPct !== null && (
          <div className="mb-6">
            <div className="w-full bg-slate-700 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-1000 ${
                  isOvertime ? "bg-red-500" : progressPct > 80 ? "bg-amber-400" : "bg-emerald-500"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>DÃ©part</span>
              <span>1 heure incluse</span>
            </div>
          </div>
        )}

        {/* STATION */}
        <div className="bg-slate-800 rounded-2xl p-4 mb-6 flex items-center gap-3 border border-slate-700">
          <span className="text-2xl">ðŸ“</span>
          <div>
            <p className="text-slate-400 text-xs">Station de dÃ©part</p>
            <p className="font-semibold">{ride?.station_name || "â€”"}</p>
          </div>
        </div>

        {/* OVERTIME INFO */}
        {isOvertime && (
          <div className="bg-red-500/10 border border-red-500/40 rounded-2xl p-4 mb-6 text-sm text-red-300">
            âš ï¸ Vous avez dÃ©passÃ© votre heure incluse. Chaque minute supplÃ©mentaire est facturÃ©e.
            Terminez votre trajet dÃ¨s que possible.
          </div>
        )}

        {/* END RIDE BUTTON */}
        <button
          onClick={handleEnd}
          disabled={ending || cancelling}
          className="w-full bg-red-500 text-white py-5 rounded-2xl font-bold text-xl hover:bg-red-600 transition shadow-xl shadow-red-900/30 disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {ending
            ? <><span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Fin du trajetâ€¦</>
            : "ðŸ Terminer le trajet"}
        </button>

        <p className="text-center text-slate-500 text-xs mt-4">
          Garez le vÃ©hicule dans une station Tourna avant de terminer.
        </p>

        {/* CANCEL BUTTON */}
        <button
          onClick={() => setShowCancelConfirm(true)}
          disabled={ending || cancelling}
          className="mt-3 w-full border border-slate-600 text-slate-400 py-3 rounded-2xl font-medium text-sm hover:border-slate-500 hover:text-slate-300 transition disabled:opacity-40"
        >
          Annuler le trajet
        </button>

        {/* CONFIRM CANCEL MODAL */}
        {showCancelConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 px-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-rose-100 flex items-center justify-center mb-4">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Annuler le trajet ?</h3>
                <p className="text-sm text-slate-500 mb-6">
                  Le vÃ©hicule sera libÃ©rÃ© et remis Ã  disposition. Cette action est irrÃ©versible.
                </p>
                <div className="flex w-full gap-3">
                  <button
                    onClick={() => setShowCancelConfirm(false)}
                    disabled={cancelling}
                    className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition disabled:opacity-50"
                  >
                    Retour
                  </button>
                  <button
                    onClick={handleCancel}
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
      </div>
    </div>
  );
}

