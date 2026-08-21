import { motion } from 'framer-motion';

export default function StatsBar({ stats }) {
  return (
    <div className="relative -mt-10 sm:-mt-14 z-20 px-4 sm:px-8 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto bg-white rounded-xl2 shadow-card-hover grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 divide-x divide-y sm:divide-y-0 divide-navy-100"
      >
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-3 px-4 sm:px-6 py-6">
            <div className="w-10 h-10 rounded-lg bg-accent-50 text-accent-500 flex items-center justify-center shrink-0">
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-lg sm:text-xl font-display font-bold text-navy-900">{s.value}</p>
              <p className="text-xs text-navy-500 font-medium">{s.label}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
