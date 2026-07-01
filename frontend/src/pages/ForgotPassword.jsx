import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../assets/3.png";
import API from "../api/axios";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setDevResetUrl("");
    setLoading(true);

    try {
      const res = await API.post("/auth/forgot-password", { email });
      if (res.data.success) {
        setMessage(res.data.message);
        if (res.data.devResetUrl) {
          setDevResetUrl(res.data.devResetUrl);
        }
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
            Mot de passe oublié
          </h1>
          <p className="text-sm text-slate-500">
            Entrez votre email pour réinitialiser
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
              {message}
            </div>
          )}

          {devResetUrl && (
            <div className="mb-4 p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-sm text-center font-medium">
              💡 [Dev Link] Utilisez ce lien pour réinitialiser : <br />
              <a href={devResetUrl} className="text-emerald-600 underline font-bold break-all hover:text-emerald-700">
                {devResetUrl}
              </a>
            </div>
          )}

          {/* EMAIL */}
          <label className="text-sm font-medium text-slate-700 block mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500"
            required
            disabled={loading}
          />

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 transition disabled:opacity-50"
          >
            {loading ? "Envoi..." : "Envoyer le lien"}
          </button>

          {/* BACK */}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="mt-3 w-full text-sm text-emerald-500 hover:underline"
            disabled={loading}
          >
            Retour à la connexion
          </button>
        </form>

      </div>
    </div>
  );
}