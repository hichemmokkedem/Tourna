function Stats() {
  const stats = [
    { number: "500+", label: "Vélos disponibles" },
    { number: "50+", label: "Stations" },
    { number: "10K+", label: "Utilisateurs" },
    { number: "50K+", label: "Trajets effectués" },
  ];

  return (
    <section className="flex flex-wrap justify-center gap-8 md:gap-16 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800/80 px-10 py-16 text-center sm:px-16 transition-colors duration-300">
      {stats.map((stat, i) => (
        <div key={i} className="min-w-[170px]">
          <h2 className="text-3xl font-extrabold text-emerald-500 mb-2">{stat.number}</h2>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{stat.label}</p>
        </div>
      ))}
    </section>
  );
}

export default Stats;