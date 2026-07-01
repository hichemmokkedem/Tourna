import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const PLAN_BENEFITS = {
  1: { emoji: "ðŸŽ«", perks: ["1 heure de trajet incluse", "0 â‚¬ de frais de dÃ©verrouillage"] },
  2: { emoji: "ðŸŒž", perks: ["120 min incluses", "Valable 24 heures", "DÃ©verrouillages illimitÃ©s"] },
  3: { emoji: "ðŸ—“ï¸", perks: ["30 min gratuites / trajet", "0 â‚¬ de dÃ©verrouillage", "AccÃ¨s 30 jours"] },
  4: { emoji: "ðŸ†", perks: ["30 min gratuites / trajet", "0 â‚¬ de dÃ©verrouillage", "AccÃ¨s 365 jours", "2 mois offerts"] },
};

export default function PaymentSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const { plan, isDebtPayment, debtInfo, payment } = location.state || {};
  const { refreshUser } = useAuth();

  useEffect(() => {
    if (!plan && !isDebtPayment) {
      navigate("/abonnements");
    } else {
      refreshUser();
    }
  }, [plan, isDebtPayment, navigate, refreshUser]);

  if (!plan && !isDebtPayment) return null;

  // â”€â”€ Debt payment success screen â”€â”€
  if (isDebtPayment) {
    const totalDebugAmt = debtInfo?.total_debt || 0;
    const chargedAmt = debtInfo?.amount_charged || Math.max(totalDebugAmt, 0.50);

    return (
      <div className="min-h-screen bg-gradient-to-b from-red-50 to-slate-100 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-3xl shadow-2xl p-8 text-center">
            {/* Animated checkmark */}
            <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
              <svg className="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <span className="text-4xl">ðŸ’³</span>

            <h1 className="text-2xl font-extrabold text-slate-900 mt-3 mb-1">
              Dettes remboursÃ©es !
            </h1>
            <p className="text-slate-500 text-sm mb-6">
              Toutes vos pÃ©nalitÃ©s de trajet ont Ã©tÃ© rÃ©glÃ©es. Votre compte est maintenant en rÃ¨gle et vous pouvez dÃ©verrouiller des vÃ©hicules et acheter des passes.
            </p>

            {/* What was paid */}
            <div className="bg-emerald-50 rounded-2xl p-4 mb-6 text-left">
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-3">Statut</p>
              <ul className="space-y-2 text-sm text-emerald-800">
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">âœ“</span> Toutes les dettes soldÃ©es</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">âœ“</span> DÃ©verrouillage de vÃ©hicules dÃ©bloquÃ©</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">âœ“</span> Achat de tickets et passes autorisÃ©</li>
              </ul>
            </div>

            {/* Payment details */}
            <div className="bg-slate-50 rounded-2xl p-4 mb-6 text-left space-y-2">
              {totalDebugAmt > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Dettes rÃ©elles</span>
                  <span className="font-bold text-red-600">{parseFloat(totalDebugAmt).toFixed(2)} â‚¬</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Montant dÃ©bitÃ©</span>
                <span className="font-bold text-emerald-600">{parseFloat(chargedAmt).toFixed(2)} â‚¬</span>
              </div>
              {debtInfo?.stripe_minimum_applied && (
                <p className="text-xs text-amber-600">
                  â„¹ï¸ Minimum Stripe de 0,50 â‚¬ appliquÃ© (diffÃ©rence non remboursÃ©e â€” frais de traitement).
                </p>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Date</span>
                <span className="font-semibold text-slate-900">{new Date().toLocaleDateString("fr-FR")}</span>
              </div>
            </div>

            <button
              onClick={() => navigate("/vehicules")}
              className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-bold text-base hover:bg-emerald-600 transition shadow-lg shadow-emerald-200"
            >
              ðŸš² Trouver un vÃ©hicule maintenant
            </button>
            <button
              onClick={() => navigate("/abonnements")}
              className="w-full mt-3 text-slate-500 text-sm hover:text-slate-800 transition"
            >
              Voir les offres d'abonnement â†’
            </button>
          </div>
          <p className="text-center text-slate-400 text-xs mt-6">
            ðŸ”’ Paiement sÃ©curisÃ© via Stripe â€¢ ReÃ§u disponible dans l'historique
          </p>
        </div>
      </div>
    );
  }

  // â”€â”€ Subscription/ticket purchase success screen â”€â”€
  const benefits = PLAN_BENEFITS[plan.id] || { emoji: "âœ…", perks: [] };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-slate-100 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-8 text-center">
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <svg className="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <span className="text-4xl">{benefits.emoji}</span>

          <h1 className="text-2xl font-extrabold text-slate-900 mt-3 mb-1">Paiement rÃ©ussi !</h1>
          <p className="text-slate-500 text-sm mb-6">
            Votre <strong>{plan.title}</strong> est maintenant actif. Vous pouvez utiliser vos vÃ©hicules Tourna dÃ¨s maintenant.
          </p>

          <div className="bg-emerald-50 rounded-2xl p-4 mb-6 text-left">
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-3">Ce qui est inclus</p>
            <ul className="space-y-2">
              {benefits.perks.map((perk, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-emerald-800">
                  <span className="text-emerald-500 font-bold">âœ“</span>
                  {perk}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 mb-6 text-left">
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-slate-500">Plan</span>
              <span className="font-semibold text-slate-900">{plan.title}</span>
            </div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-slate-500">Montant payÃ©</span>
              <span className="font-bold text-emerald-600">{plan.price_display}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Date</span>
              <span className="font-semibold text-slate-900">
                {payment?.paid_at
                  ? new Date(payment.paid_at).toLocaleDateString("fr-FR")
                  : new Date().toLocaleDateString("fr-FR")}
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate("/vehicules")}
            className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-bold text-base hover:bg-emerald-600 transition shadow-lg shadow-emerald-200"
          >
            ðŸš² Utiliser mon abonnement maintenant
          </button>
          <button
            onClick={() => navigate("/mon-compte")}
            className="w-full mt-3 text-slate-500 text-sm hover:text-slate-800 transition"
          >
            Voir mon compte â†’
          </button>
        </div>

        <p className="text-center text-slate-400 text-xs mt-6">
          ðŸ”’ Paiement sÃ©curisÃ© via Stripe â€¢ ReÃ§u envoyÃ© par email
        </p>
      </div>
    </div>
  );
}
