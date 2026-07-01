import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

const plans = [
  {
    id: 1,
    title: "Ticket 1 Heure",
    emoji: "🎫",
    price: "3.00",
    price_display: "3,00 €",
    unlock_fee: "0 € de déverrouillage",
    period: " / heure",
    description: "Idéal pour un trajet court unique",
    badge: null,
    color: "slate",
    features: [
      "1 heure de trajet incluse",
      "0 € de frais de déverrouillage",
      "Tous véhicules disponibles",
      "Assurance incluse",
      "Annulation gratuite",
    ],
    cta: "Acheter un Ticket",
  },
  {
    id: 2,
    title: "Pass 24h",
    emoji: "🌞",
    price: "9.90",
    price_display: "9,90 €",
    unlock_fee: "120 min incluses",
    period: " / 24 heures",
    description: "Parfait pour visiter la ville toute une journée",
    badge: "⭐ Populaire",
    color: "emerald",
    features: [
      "Valable 24 heures",
      "Déverrouillages illimités",
      "120 minutes de trajet incluses",
      "Puis 0,15 €/min seulement",
      "Assurance incluse",
      "Support prioritaire",
    ],
    cta: "Prendre un Pass 24h",
  },
  {
    id: 3,
    title: "Pass Mensuel",
    emoji: "🗓️",
    price: "24.90",
    price_display: "24,90 €",
    unlock_fee: "30 min/trajet offertes",
    period: " / mois",
    description: "Pour les trajets quotidiens — économisez chaque jour",
    badge: null,
    color: "slate",
    features: [
      "0 € de frais de déverrouillage",
      "30 premières minutes gratuites / trajet",
      "Puis 0,15 €/min seulement",
      "Renouvellement automatique",
      "Assurance premium",
      "Support 24/7",
    ],
    cta: "S'abonner au mois",
  },
  {
    id: 4,
    title: "Pass Annuel",
    emoji: "🏆",
    price: "199.00",
    price_display: "199 €",
    unlock_fee: "≈ 16,58 €/mois",
    period: " / an",
    description: "La meilleure offre — 2 mois offerts par rapport au mensuel",
    badge: "🏆 Meilleur rapport qualité / prix",
    color: "amber",
    features: [
      "0 € de frais de déverrouillage",
      "30 premières minutes gratuites / trajet",
      "Puis 0,15 €/min seulement",
      "Économisez 30% vs mensuel",
      "Assurance premium VIP",
      "Support VIP dédié",
      "2 mois offerts",
    ],
    cta: "S'abonner à l'année",
  },
];

const colorMap = {
  slate: {
    border: "border-slate-200 dark:border-slate-800",
    bg: "bg-white dark:bg-slate-900",
    icon: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
    badge: "bg-slate-900 dark:bg-slate-700 text-white",
    btn: "bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 dark:hover:bg-slate-700",
    price: "text-slate-900 dark:text-white",
  },
  emerald: {
    border: "border-emerald-500 dark:border-emerald-400/80",
    bg: "bg-emerald-50/20 dark:bg-emerald-950/10",
    icon: "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400",
    badge: "bg-emerald-500 dark:bg-emerald-600 text-white",
    btn: "bg-emerald-500 dark:bg-emerald-600 text-white hover:bg-emerald-600 dark:hover:bg-emerald-500 shadow-lg shadow-emerald-100 dark:shadow-none",
    price: "text-emerald-600 dark:text-emerald-400",
  },
  amber: {
    border: "border-amber-400 dark:border-amber-500",
    bg: "bg-amber-50/15 dark:bg-amber-950/5",
    icon: "bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400",
    badge: "bg-amber-400 dark:bg-amber-500 text-slate-900 dark:text-white",
    btn: "bg-amber-500 dark:bg-amber-600 text-white hover:bg-amber-600 dark:hover:bg-amber-500 font-bold",
    price: "text-amber-600 dark:text-amber-400",
  },
};

export default function Abonnements() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hoveredId, setHoveredId] = useState(null);
  const [debtAmount, setDebtAmount] = useState(0);

  useEffect(() => {
    const fetchDebt = async () => {
      try {
        const res = await API.get("/payments/debt");
        if (res.data.success) {
          setDebtAmount(res.data.debt);
        }
      } catch (err) {
        console.error("Error fetching debt:", err);
      }
    };
    if (user) fetchDebt();
  }, [user]);

  const handleChoosePlan = (plan) => {
    if (!user) {
      navigate("/login", { state: { from: "/abonnements", plan } });
      return;
    }
    // Blocked by debt — scroll to banner (it’s already visible, nothing more needed)
    if (debtAmount > 0) return;
    navigate("/payment", { state: { plan } });
  };

  const activePlanType = user?.activeSubscription?.plan_type;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12 transition-colors duration-300">
      {/* HERO HEADER */}
      <div className="text-center pt-8 pb-10 px-6">
        <span className="inline-block bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold px-3 py-1 rounded-full mb-4 tracking-wider uppercase">
          🚲 Mobilité Flexible
        </span>
        <h1 className="text-5xl font-extrabold text-slate-900 dark:text-slate-100 leading-tight">
          Choisissez votre
          <br />
          <span className="text-emerald-500">façon de rouler</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-4 max-w-xl mx-auto text-lg">
          Pas d'horaires imposés. Achetez un ticket ou souscrivez un pass, puis déverrouillez n'importe quel véhicule en un clic.
        </p>

        {/* HOW IT WORKS */}
        <div className="flex justify-center gap-8 mt-10 flex-wrap">
          {[
            { icon: "📍", label: "Trouvez un véhicule", desc: "Sur la carte en temps réel" },
            { icon: "🔓", label: "Déverrouillez", desc: "Avec votre ticket ou pass" },
            { icon: "🏁", label: "Roulez librement", desc: "Déposez à n'importe quelle station" },
          ].map((step) => (
            <div key={step.label} className="flex flex-col items-center gap-1 w-32">
              <span className="text-3xl">{step.icon}</span>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-1">{step.label}</p>
              <p className="text-slate-400 dark:text-slate-500 text-xs text-center">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ACTIVE SUBSCRIPTION BANNER */}
      {user?.hasActiveSubscription && (
        <div className="max-w-5xl mx-auto px-6 mb-6">
          <div className="bg-emerald-500 text-white rounded-2xl px-6 py-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">✅</span>
              <div>
                <p className="font-bold">Vous avez un accès actif !</p>
                <p className="text-emerald-100 text-sm">
                  Formule active : <span className="capitalize font-semibold">{activePlanType?.replace('_', ' ')}</span> — expire le{" "}
                  {new Date(user.activeSubscription.end_date).toLocaleString("fr-FR")}
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate("/vehicules")}
              className="bg-white text-emerald-600 font-semibold px-5 py-2 rounded-xl hover:bg-emerald-50 transition text-sm"
            >
              Déverrouiller un véhicule →
            </button>
          </div>
        </div>
      )}

      {/* ⚠️ DEBT BLOCKING BANNER — shown above plans if user has unpaid penalties */}
      {user && debtAmount > 0 && (
        <div className="max-w-5xl mx-auto px-6 mb-6">
          <div className="rounded-2xl border-2 border-red-300 bg-red-50 dark:bg-red-950/20 dark:border-red-800 overflow-hidden shadow-lg">
            {/* Top bar */}
            <div className="bg-red-500 text-white px-6 py-3 flex items-center gap-3">
              <span className="text-xl">🚨</span>
              <p className="font-bold text-sm flex-1">
                Achat bloqué — Pénalité de trajet impayée : {debtAmount.toFixed(2)} €
              </p>
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                {debtAmount < 0.50 ? `0,50 € débité (min Stripe)` : `${debtAmount.toFixed(2)} € débité`}
              </span>
            </div>
            {/* Body */}
            <div className="px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex-1">
                <p className="text-slate-700 dark:text-slate-300 text-sm">
                  Vous avez dépassé la durée incluse dans votre dernier trajet. Veuillez régler vos pénalités pour pouvoir acheter un nouveau ticket ou pass.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Le paiement est sécurisé via Stripe. Un minimum de 0,50 € s'applique pour les petits montants.
                </p>
              </div>
              <div className="flex gap-3 shrink-0">
                <button
                  onClick={() => navigate("/mon-compte")}
                  className="text-sm text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-600 px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Voir mon compte
                </button>
                <button
                  onClick={() => navigate("/payment", { state: { isDebtPayment: true, debtAmount } })}
                  className="text-sm bg-red-500 hover:bg-red-600 text-white font-bold px-5 py-2 rounded-xl transition shadow-md"
                >
                  💳 Régler {debtAmount.toFixed(2)} €
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PLANS GRID */}
      <div className="max-w-5xl mx-auto px-6 pb-16">
        <div className={`grid md:grid-cols-2 gap-6 transition-all ${debtAmount > 0 ? "opacity-50 pointer-events-none select-none" : ""}`}>
          {plans.map((plan) => {
            const colors = colorMap[plan.color];
            const isHovered = hoveredId === plan.id;
            return (
              <div
                key={plan.id}
                onMouseEnter={() => setHoveredId(plan.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`relative rounded-3xl p-8 border-2 transition-all duration-300 cursor-pointer
                          flex flex-col h-full
                          ${colors.border} ${colors.bg}
                          ${isHovered ? "shadow-2xl -translate-y-1" : "shadow-md"}
                `}
              >
                {/* BADGE */}
                {plan.badge && (
                  <span className={`absolute -top-4 left-6 ${colors.badge} text-xs px-4 py-1.5 rounded-full font-semibold shadow-lg`}>
                    {plan.badge}
                  </span>
                )}

                {/* HEADER */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl text-2xl ${colors.icon}`}>
                      {plan.emoji}
                    </span>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-3">{plan.title}</h2>
                    <p className="text-slate-400 dark:text-slate-500 text-sm mt-0.5">{plan.description}</p>
                  </div>
                </div>

                {/* PRICE */}
                <div className="mt-4 mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-extrabold ${colors.price}`}>
                      {plan.price_display}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 text-sm">{plan.period}</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">{plan.unlock_fee}</p>
                </div>

                {/* DIVIDER */}
                <div className="border-t border-slate-100 dark:border-slate-800 mb-6"></div>

                {/* FEATURES */}
                <ul className="space-y-2.5 flex-1 mb-8">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                      <span className="text-emerald-500 font-bold shrink-0">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>

                {/* CTA BUTTON */}
                <button
                  onClick={() => handleChoosePlan(plan)}
                  className={`w-full py-3.5 rounded-2xl font-semibold text-sm transition-all duration-200
                    ${colors.btn}
                    ${isHovered ? "shadow-lg scale-[1.02]" : ""}
                  `}
                >
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>

        {/* BOTTOM REASSURANCE */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          {[
            { icon: "🔒", title: "Paiement sécurisé", desc: "Chiffrement SSL & Stripe" },
            { icon: "🚫", title: "Sans engagement", desc: "Résiliez à tout moment" },
            { icon: "⚡", title: "Activation immédiate", desc: "Accès instantané après paiement" },
          ].map((item) => (
            <div key={item.title} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
              <span className="text-3xl">{item.icon}</span>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-2">{item.title}</p>
              <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}