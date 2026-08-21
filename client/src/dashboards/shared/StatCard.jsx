export default function StatCard({ icon: Icon, label, value, trend, trendUp }) {
  return (
    <div className="bg-white rounded-xl2 shadow-card p-5 flex items-start justify-between">
      <div>
        <p className="text-xs text-navy-400 font-medium mb-1">{label}</p>
        <p className="text-2xl font-display font-bold text-navy-900">{value}</p>
        {trend && (
          <p className={`text-xs font-semibold mt-2 ${trendUp ? 'text-emerald-600' : 'text-red-500'}`}>
            {trendUp ? '↑' : '↓'} {trend}
          </p>
        )}
      </div>
      <div className="w-11 h-11 rounded-xl bg-accent-50 text-accent-500 flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}
