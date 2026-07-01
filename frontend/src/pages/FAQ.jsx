import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "Comment fonctionne la location de vélos ?",
    answer:
      "Inscrivez-vous, choisissez un vélo sur la carte ou le catalogue, réservez-le et récupérez-le à la station indiquée. Retournez-le à n'importe quelle station du réseau.",
  },
  {
    question: "Quels types de véhicules sont disponibles ?",
    answer:
      "Nous proposons des vélos électriques, scooters électriques et vélos urbains adaptés à tous les trajets.",
  },
  {
    question: "Comment fonctionne le paiement ?",
    answer:
      "Le paiement se fait en ligne via carte bancaire ou via votre abonnement actif.",
  },
  {
    question: "Comment fonctionne le système d'abonnement ?",
    answer:
      "Choisissez un plan (journalier, mensuel ou annuel) pour bénéficier d’un accès illimité et de tarifs réduits.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0); // first open

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 px-6 py-12 transition-colors duration-300">
      
      {/* HEADER */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">
          Questions Fréquentes
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Trouvez rapidement les réponses à vos questions.
        </p>
      </div>

      {/* FAQ LIST */}
      <div className="max-w-4xl mx-auto space-y-4">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm transition-colors"
          >
            {/* QUESTION */}
            <div
              onClick={() => toggle(index)}
              className="flex justify-between items-center cursor-pointer select-none"
            >
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 transition-colors">
                {faq.question}
              </h3>

              <ChevronDown
                className={`text-slate-500 dark:text-slate-400 transition-transform ${
                  openIndex === index ? "rotate-180" : ""
                }`}
              />
            </div>

            {/* ANSWER */}
            {openIndex === index && (
              <p className="mt-4 text-slate-500 dark:text-slate-400 text-sm leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-4 transition-colors">
                {faq.answer}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}