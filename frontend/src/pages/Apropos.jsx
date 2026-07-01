import { Bike, Users, Leaf, Lightbulb } from "lucide-react";

export default function Apropos() {
  return (
    <div className="bg-slate-100 dark:bg-slate-950 min-h-screen px-6 py-12 transition-colors duration-300">
      
      {/* HEADER */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">
          À propos de <span className="text-emerald-500">Tourna</span>
        </h1>
        <p className="mt-3 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
          Tourna est né d'une vision simple : rendre la mobility urbaine plus verte,
          plus accessible et plus intelligente.
        </p>
      </div>

      {/* MISSION */}
      <div className="grid md:grid-cols-2 gap-10 items-center max-w-5xl mx-auto mb-16">
        
        <div>
          <h2 className="text-2xl font-semibold mb-4 text-slate-900 dark:text-slate-150">Notre Mission</h2>
          <p className="text-slate-600 dark:text-slate-300 mb-4">
            Nous croyons que la mobilité durable est la clé d’un avenir meilleur.
            Tourna met à disposition des vélos et scooters électriques
            partagés pour réduire la pollution, décongestionner les villes et offrir
            une alternative pratique aux transports traditionnels.
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            Avec un réseau de stations stratégiquement placées et une application intuitive,
            nous rendons le transport vert accessible à tous.
          </p>
        </div>

        {/* RIGHT CARD */}
        <div className="bg-emerald-100 dark:bg-emerald-950/20 rounded-3xl p-8 flex flex-col items-center justify-center text-center border border-emerald-200 dark:border-emerald-900/50">
          <Bike className="text-emerald-500 mb-3" size={40} />
          <p className="text-emerald-600 dark:text-emerald-400 font-semibold">
            Mobilité verte intelligente
          </p>
        </div>
      </div>

      {/* VALUES */}
      <div className="max-w-5xl mx-auto">
        <h2 className="text-center text-2xl font-semibold mb-10 text-slate-900 dark:text-slate-150">
          Nos Valeurs
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          
          {/* CARD */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 text-center shadow-sm border border-slate-100 dark:border-slate-800">
            <Lightbulb className="mx-auto text-emerald-500 mb-3" />
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Qualité</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Des véhicules entretenus et un service fiable.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 text-center shadow-sm border border-slate-100 dark:border-slate-800">
            <Users className="mx-auto text-emerald-500 mb-3" />
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Communauté</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Construire une communauté de citoyens engagés.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 text-center shadow-sm border border-slate-100 dark:border-slate-800">
            <Lightbulb className="mx-auto text-emerald-500 mb-3" />
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Innovation</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Technologies modernes pour une mobilité intelligente.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 text-center shadow-sm border border-slate-100 dark:border-slate-800">
            <Leaf className="mx-auto text-emerald-500 mb-3" />
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Écologie</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Chaque trajet contribue à réduire les émissions de CO2.
            </p>
          </div>

        </div>
      </div>

      {/* CONTACT */}
      <div className="max-w-5xl mx-auto mt-16 border-t border-slate-200 dark:border-slate-800 pt-8 text-sm text-slate-600 dark:text-slate-350">
        <h3 className="font-semibold mb-4 text-slate-800 dark:text-slate-250">Contact</h3>

        <p>📍 Boumerdès, Algérie</p>
        <p>📞 +213 555 123 456</p>
        <p>✉️ contact@tourna.dz</p>

        <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-10">
          © 2026 Tourna. Tous droits réservés.
        </p>
      </div>
    </div>
  );
}