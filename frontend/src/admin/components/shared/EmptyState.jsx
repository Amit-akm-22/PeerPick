import { Inbox } from 'lucide-react';

export default function EmptyState({ message = 'No records found.', description, action }) {
  return (
    <div className="card flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="w-12 h-12 rounded-full bg-surface-800 flex items-center justify-center mb-4">
        <Inbox size={22} className="text-surface-500" />
      </div>
      <p className="text-sm font-medium text-surface-300 mb-1">{message}</p>
      {description && <p className="text-xs text-surface-500 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
