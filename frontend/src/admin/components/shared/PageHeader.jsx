import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PageHeader({ title, description, actions, backTo }) {
  const navigate = useNavigate();

  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div className="flex items-start gap-3 min-w-0">
        {backTo && (
          <button
            onClick={() => navigate(backTo)}
            className="btn-ghost p-1.5 mt-0.5 shrink-0"
            aria-label="Go back"
          >
            <ChevronLeft size={18} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-surface-100 truncate">{title}</h1>
          {description && <p className="text-sm text-surface-500 mt-0.5">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
