import { motion } from 'framer-motion';

/**
 * Full-bleed hero with navy gradient over a construction background image.
 * Matches: Products / Suppliers / Services / About / Contact reference pages.
 */
export default function PageHero({ eyebrow, titleLine1, titleLine2, description, features = [], bgImage, children }) {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 hero-zoom-bg"
        style={{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'linear-gradient(100deg, rgba(6,13,31,0.94) 0%, rgba(6,13,31,0.82) 40%, rgba(6,13,31,0.35) 75%)',
        }}
      />
      <div className="container-app py-20 sm:py-24 lg:py-28 relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <p className="eyebrow mb-4">{eyebrow}</p>
          <h1 className="text-4xl sm:text-5xl font-display font-extrabold leading-tight mb-5">
            <span className="text-white block">{titleLine1}</span>
            <span className="text-accent-500 block">{titleLine2}</span>
          </h1>
          {description && <p className="text-navy-200 text-base sm:text-lg leading-relaxed mb-8 max-w-xl">{description}</p>}

          {features.length > 0 && (
            <div className="flex flex-wrap gap-x-8 gap-y-4 mb-8">
              {features.map((f) => (
                <div key={f.label} className="hero-feature">
                  <f.icon className="w-5 h-5 text-accent-500" />
                  <span>{f.label}</span>
                </div>
              ))}
            </div>
          )}

          {children}
        </motion.div>
      </div>
    </section>
  );
}
