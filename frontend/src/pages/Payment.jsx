import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const CheckoutForm = ({ plan, isDebtPayment, debtInfo }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cardName, setCardName] = useState("");

  const isDark = document.documentElement.classList.contains("dark");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    if (!cardName.trim()) { setError("Nom sur la carte requis"); return; }

    setLoading(true);
    setError("");

    try {
      // ── Debt payment: single aggregated intent ──
      const intentBody = isDebtPayment
        ? { pay_all_debts: true }
        : { amount: plan.price, subscription_id: plan.id };

      const intentResponse = await fetch("http://localhost:5000/api/payments/create-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(intentBody),
      });
      const intentData = await intentResponse.json();

      if (!intentResponse.ok) {
        throw new Error(intentData.message || "Erreur lors de la création du paiement");
      }

      const result = await stripe.confirmCardPayment(intentData.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: { name: cardName },
        },
      });
      if (result.error) throw new Error(result.error.message);

      const confirmBody = isDebtPayment
        ? { paymentIntentId: result.paymentIntent.id, pay_all_debts: true }
        : { paymentIntentId: result.paymentIntent.id, subscription_id: plan.id, amount: plan.price };

      const confirmResponse = await fetch("http://localhost:5000/api/payments/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(confirmBody),
      });
      const confirmData = await confirmResponse.json();

      if (!confirmResponse.ok) {
        throw new Error(confirmData.message || "Erreur lors de la confirmation");
      }

      navigate("/payment-success", {
        state: {
          plan: isDebtPayment ? null : plan,
          isDebtPayment,
          debtInfo: isDebtPayment ? intentData : null,
          payment: confirmData.payment,
        },
      });
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Nom sur la carte
          </label>
          <input
            type="text"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            placeholder="JEAN DUPONT"
            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded-xl focus:outline-none focus:border-emerald-500 transition-colors"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Détails de la carte
          </label>
          <div className="p-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 transition-colors">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: "16px",
                    color: isDark ? "#e2e8f0" : "#334155",
                    "::placeholder": { color: isDark ? "#64748b" : "#94a3b8" },
                    backgroundColor: "transparent",
                  },
                  invalid: { color: "#ef4444" },
                },
              }}
            />
          </div>
        </div>

        {/* Stripe minimum notice for small debts */}
        {isDebtPayment && debtInfo?.stripe_minimum_applied && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-700 dark:text-amber-400">
            ℹ️ Le montant minimum requis par Stripe est de 0,50 €. Votre dette réelle de{" "}
            <strong>{parseFloat(debtInfo.total_debt).toFixed(2)} €</strong> sera entièrement soldée ;
            la différence de <strong>{(0.50 - debtInfo.total_debt).toFixed(2)} €</strong> couvre les frais de traitement.
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 rounded-lg text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!stripe || loading}
          className={`w-full mt-6 py-3 rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md
            ${isDebtPayment
              ? "bg-red-500 hover:bg-red-600 text-white shadow-red-200 dark:shadow-none"
              : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/10 dark:shadow-none"
            }`}
        >
          {loading
            ? "Traitement en cours..."
            : isDebtPayment
            ? "💳 Régler toutes mes dettes"
            : "Payer maintenant"}
        </button>
      </div>
    </form>
  );
};

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { plan, isDebtPayment, debtAmount } = location.state || {};

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [debtInfo, setDebtInfo] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/auth/me", { credentials: "include" });
        if (!response.ok) {
          navigate("/login", { state: { from: "/payment", plan } });
          return;
        }
      } catch {
        navigate("/login", { state: { from: "/payment", plan } });
      } finally {
        setCheckingAuth(false);
      }
    };
    checkAuth();
  }, [navigate, plan]);

  // Pre-fetch debt info if paying debt (to show stripe_minimum_applied notice)
  useEffect(() => {
    if (!isDebtPayment) return;
    const STRIPE_MIN = 0.50;
    const total_debt = debtAmount || 0;
    const amount_charged = Math.max(total_debt, STRIPE_MIN);
    setDebtInfo({
      total_debt,
      amount_charged,
      stripe_minimum_applied: amount_charged > total_debt,
    });
  }, [isDebtPayment, debtAmount]);

  if (!plan && !isDebtPayment) {
    navigate("/abonnements");
    return null;
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Vérification…</p>
        </div>
      </div>
    );
  }

  const chargedAmount = isDebtPayment
    ? Math.max(debtAmount || 0, 0.50)
    : parseFloat(plan?.price || 0);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 py-12 px-4 transition-colors duration-300">
      <div className="max-w-md mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          {isDebtPayment ? (
            <>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">⚠️</span>
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                Régularisation de Pénalités
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2">
                Soldez toutes vos dettes de trajet en un seul paiement
              </p>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Paiement Sécurisé</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2">
                {plan.title} — {plan.price_display} {plan.period}
              </p>
            </>
          )}
        </div>

        {/* Summary Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg dark:shadow-none border border-transparent dark:border-slate-800 p-6 transition-colors">

          {/* Amount Summary */}
          <div className={`mb-6 p-4 rounded-xl border transition-colors ${
            isDebtPayment
              ? "bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/40"
              : "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40"
          }`}>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {isDebtPayment ? "Pénalités de trajet" : "Plan choisi"}
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {isDebtPayment ? `${(debtAmount || 0).toFixed(2)} € de dettes` : plan.title}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-600 dark:text-slate-400">Montant débité</p>
                <p className={`text-xl font-black ${isDebtPayment ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                  {chargedAmount.toFixed(2)} €
                </p>
                {isDebtPayment && debtInfo?.stripe_minimum_applied && (
                  <p className="text-xs text-amber-600 mt-0.5">minimum Stripe appliqué</p>
                )}
              </div>
            </div>
          </div>

          <Elements stripe={stripePromise}>
            <CheckoutForm
              plan={plan}
              isDebtPayment={isDebtPayment}
              debtInfo={debtInfo}
            />
          </Elements>

          <div className="mt-6 text-center">
            <p className="text-xs text-slate-400 dark:text-slate-500">
              🔒 Paiement 100% sécurisé via Stripe
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Test: Utilisez 4242 4242 4242 4242 comme numéro de carte
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}