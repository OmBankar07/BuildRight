export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4">
      {Icon && (
        <div className="w-14 h-14 rounded-full bg-navy-50 text-navy-300 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <p className="font-display font-semibold text-navy-900">{title}</p>
      {description && <p className="text-sm text-navy-400 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
