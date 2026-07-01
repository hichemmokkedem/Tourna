import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Logo from "../assets/3.png";
import API from "../api/axios";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("Jeton de réinitialisation manquant ou invalide.");
      return;
    }

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);

    try {
      const res = await API.post("/auth/reset-password", { token, password });
      if (res.data.success) {
        setMessage(res.data.message || "Votre mot de passe a été modifié avec succès !");
        setTimeout(() => {
          navigate("/login");
        }, 3000);
      } else {
        setError(res.data.message || "Une erreur est survenue.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      
      {/* MAIN CONTAINER */}
      <div className="w-full max-w-md">

        {/* HEADER */}
        <div className="text-center mb-6">
          <img src={Logo} alt="logo" className="mx-auto w-36 mb-4" />
          <h1 className="text-2xl font-bold text-slate-900">
            Nouveau mot de passe
          </h1>
          <p className="text-sm text-slate-500">
            Saisissez votre nouveau mot de passe sécurisé
          </p>
        </div>

        {/* CARD */}
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm text-center">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm text-center">
              {message} <br />
              <span className="text-xs text-emerald-600">Redirection vers la page de connexion...</span>
            </div>
          )}

          {/* PASSWORD */}
          <label className="text-sm font-medium text-slate-700 block mb-1">
            Nouveau mot de passe
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500 mb-4"
            required
            disabled={loading || !!message}
            placeholder="••••••••"
          />

          {/* CONFIRM PASSWORD */}
          <label className="text-sm font-medium text-slate-700 block mb-1">
            Confirmer le mot de passe
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500"
            required
            disabled={loading || !!message}
            placeholder="••••••••"
          />

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading || !!message}
            className="mt-6 w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 transition disabled:opacity-50"
          >
            {loading ? "Modification..." : "Modifier le mot de passe"}
          </button>

          {/* BACK TO LOGIN */}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="mt-3 w-full text-sm text-slate-500 hover:underline"
            disabled={loading}
          >
            Annuler
          </button>
        </form>

      </div>
    </div>
  );
}
