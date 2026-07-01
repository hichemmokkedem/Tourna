import { useState } from "react";
import { MapPin, Phone, Mail, Send, CheckCircle } from "lucide-react";

export default function Contacts() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);

    setTimeout(() => {
      setSent(false);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 px-6 py-12 transition-colors duration-300">
      
      {/* HEADER */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">Contactez-nous</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Une question ? N'hÃ©sitez pas Ã  nous Ã©crire, notre Ã©quipe vous rÃ©pondra dans les plus brefs dÃ©lais.
        </p>
      </div>

      {/* CONTENT */}
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
        
        {/* LEFT SIDE */}
        <div className="space-y-6">
          
          {/* CARD */}
          <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="bg-emerald-100 dark:bg-emerald-950/20 p-3 rounded-xl">
              <MapPin className="text-emerald-500" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Adresse</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">BoumerdÃ¨s, AlgÃ©rie</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="bg-emerald-100 dark:bg-emerald-950/20 p-3 rounded-xl">
              <Phone className="text-emerald-500" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">TÃ©lÃ©phone</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">+213 555 123 456</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="bg-emerald-100 dark:bg-emerald-950/20 p-3 rounded-xl">
              <Mail className="text-emerald-500" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Email</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">contact@tourna.dz</p>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE (FORM) */}
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors"
        >
          
          {/* NAME + EMAIL */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-600 dark:text-slate-300">Nom</label>
              <input className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-4 py-2 focus:outline-none focus:border-emerald-500" />
            </div>

            <div>
              <label className="text-sm text-slate-600 dark:text-slate-300">Email</label>
              <input className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-4 py-2 focus:outline-none focus:border-emerald-500" />
            </div>
          </div>

          {/* SUBJECT */}
          <div className="mt-4">
            <label className="text-sm text-slate-600 dark:text-slate-300">Sujet</label>
            <input className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-4 py-2 focus:outline-none focus:border-emerald-500" />
          </div>

          {/* MESSAGE */}
          <div className="mt-4">
            <label className="text-sm text-slate-600 dark:text-slate-300">Message</label>
            <textarea
              rows="4"
              className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-4 py-2 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            className="mt-6 w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl transition-colors font-bold shadow-md shadow-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20"
          >
            <Send size={18} />
            Envoyer
          </button>
        </form>
      </div>

      {/* SUCCESS MESSAGE */}
      {sent && (
        <div className="fixed bottom-6 right-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg px-4 py-3 rounded-xl flex items-center gap-2 transition-colors">
          <CheckCircle className="text-emerald-500" size={18} />
          <span className="text-sm text-slate-800 dark:text-slate-200">Message envoyÃ© avec succÃ¨s !</span>
        </div>
      )}
    </div>
  );
}
