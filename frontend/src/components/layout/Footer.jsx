import { NavLink } from 'react-router-dom';

/* Inline SVG social icons */
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="15" height="15">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
  </svg>
);

const TwitterIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="15" height="15">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
    <rect x="2" y="9" width="4" height="12"/>
    <circle cx="4" cy="4" r="2"/>
  </svg>
);

const socials = [
  { label: 'Instagram', href: 'https://instagram.com', Icon: InstagramIcon, hover: 'hover:text-pink-500' },
  { label: 'Twitter',   href: 'https://twitter.com',   Icon: TwitterIcon,   hover: 'hover:text-sky-500' },
  { label: 'LinkedIn',  href: 'https://linkedin.com',  Icon: LinkedInIcon,  hover: 'hover:text-blue-600' },
];

const quickLinks = [
  { to: '/buy',     label: 'Browse' },
  { to: '/campus',  label: 'Campus' },
  { to: '/sell',    label: 'Sell' },
];

export default function Footer() {
  return (
    <footer className="border-t border-ink-faint bg-paper mt-auto">
      <div className="max-w-6xl mx-auto px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

        {/* Brand + copyright */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <img src="/image.png" alt="Peerpick Logo" className="w-4 h-4 object-contain shrink-0" />
            <img src="/image copy.png" alt="Peerpick" className="h-[14px] object-contain" />
          </div>
          <span className="text-ink-faint">·</span>
          <span className="text-[12px] text-ink-soft">© {new Date().getFullYear()}</span>
        </div>

        {/* Quick links */}
        <nav className="hidden sm:flex items-center gap-4" aria-label="Footer navigation">
          {quickLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `text-[12px] transition-colors ${isActive ? 'text-moss font-semibold' : 'text-ink-soft hover:text-moss'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Socials */}
        <div className="flex items-center gap-3">
          {socials.map(({ label, href, Icon, hover }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={`text-ink-soft transition-colors ${hover}`}
            >
              <Icon />
            </a>
          ))}
        </div>

      </div>
    </footer>
  );
}
