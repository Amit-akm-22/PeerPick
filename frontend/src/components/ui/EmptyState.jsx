import {
  HelpCircle, CheckCircle2, XCircle, Plus, Inbox, Mail,
  Package, Search, Heart, ShoppingBag, AlertTriangle
} from 'lucide-react';

/* Map mark strings to Lucide icon + color */
const ICON_MAP = {
  '?':    { Icon: HelpCircle,    color: '#D9A441', bg: 'rgba(217,164,65,0.15)'   },
  '✓':    { Icon: CheckCircle2,  color: '#4A6B4D', bg: 'rgba(74,107,77,0.11)'   },
  '✕':    { Icon: XCircle,       color: '#B5533C', bg: 'rgba(181,83,60,0.11)'   },
  '+':    { Icon: Plus,          color: '#4A6B4D', bg: 'rgba(74,107,77,0.11)'   },
  '!':    { Icon: AlertTriangle, color: '#B5533C', bg: 'rgba(181,83,60,0.11)'   },
  '📬':   { Icon: Inbox,         color: '#4A6B4D', bg: 'rgba(74,107,77,0.11)'   },
  '✉️':   { Icon: Mail,          color: '#D9A441', bg: 'rgba(217,164,65,0.15)'  },
  '📦':   { Icon: Package,       color: '#7C3AED', bg: 'rgba(124,58,237,0.09)'  },
  '🔍':   { Icon: Search,        color: '#2563EB', bg: 'rgba(37,99,235,0.10)'   },
  '🤍':   { Icon: Heart,         color: '#F87171', bg: 'rgba(248,113,113,0.12)' },
  '✦':    { Icon: ShoppingBag,   color: '#D9A441', bg: 'rgba(217,164,65,0.15)'  },
};

const DEFAULT = { Icon: HelpCircle, color: '#D9A441', bg: 'rgba(217,164,65,0.15)' };

export default function EmptyState({ title, message, mark = '✦' }) {
  const { Icon, color, bg } = ICON_MAP[mark] || DEFAULT;

  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 gap-4 fade-up">
      {/* Icon box */}
      <div className="relative">
        <div
          className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center -rotate-3 shadow-sm border"
          style={{ background: bg, borderColor: `${color}30` }}
        >
          <Icon size={26} style={{ color }} strokeWidth={1.8} className="rotate-3" />
        </div>
        {/* Decorative dots */}
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-moss-soft border border-moss/20" />
        <span className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-gold-soft border border-gold/20" />
      </div>

      <div>
        <h3 className="font-serif text-[20px] font-bold text-ink mb-1.5">{title}</h3>
        <p className="text-[14px] text-ink-soft leading-relaxed max-w-xs mx-auto">{message}</p>
      </div>
    </div>
  );
}
