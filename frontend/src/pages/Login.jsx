import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/3.png";

const Login = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const initializeGoogle = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse,
        });
        const container = document.getElementById("googleButton");
        const width = container ? container.offsetWidth : 400;
        window.google.accounts.id.renderButton(
          container,
          { 
            theme: "outline", 
            size: "large", 
            width: width || 400,
            text: "signin_with",
            shape: "pill",
            logo_alignment: "left"
          }
        );
      }
    };

    if (window.google) {
      initializeGoogle();
    } else {
      const interval = setInterval(() => {
        if (window.google) {
          initializeGoogle();
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, []);

  const handleGoogleResponse = async (response) => {
    setError("");
    setLoading(true);
    try {
      const data = await loginWithGoogle(response.credential);
      if (data.user?.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/abonnements");
      }
    } catch (err) {
      setError(err.message || "Erreur de connexion avec Google");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await login(email, password);
      if (data.user?.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/abonnements");
      }
    } catch (err) {
      setError(err.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center px-4 transition-colors duration-300">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <img
            src={logo}
            alt="logo"
            className="mx-auto w-36 mb-4 transition-all duration-300 dark:[filter:invert(1)_hue-rotate(180deg)]"
          />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Connexion</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Connectez-vous à votre compte
          </p>
        </div>

        {/* TABS */}
        <div className="flex rounded-xl bg-slate-200 dark:bg-slate-800 p-1 transition-colors">
          <button className="flex-1 rounded-lg bg-white dark:bg-slate-900 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100 shadow transition-colors">
            Connexion
          </button>
          <button
            onClick={() => navigate("/signup")}
            className="flex-1 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
          >
            Inscription
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleLogin}
          className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-lg dark:shadow-none transition-colors duration-300"
        >
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 rounded-lg text-sm">
              {error}
            </div>
          )}

          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 px-4 py-2.5 outline-none focus:border-emerald-500 transition-colors"
            required
          />

          <label className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-300 block">
            Mot de passe
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 px-4 py-2.5 outline-none focus:border-emerald-500 transition-colors"
            required
          />

          <button
            type="button"
            className="mt-3 text-sm text-emerald-500 hover:text-emerald-600 hover:underline"
            onClick={() => navigate("/forgot-password")}
          >
            Mot de passe oublié ?
          </button>

          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-xl bg-emerald-500 hover:bg-emerald-600 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 shadow-md shadow-emerald-500/20 dark:shadow-none"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          <div className="mt-4 relative flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
            <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">ou continuer avec</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
          </div>
          <div className="mt-3 w-full overflow-hidden rounded-xl">
            <div id="googleButton" className="w-full flex justify-center"></div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;