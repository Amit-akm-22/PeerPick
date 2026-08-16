import { getInitials } from '../../utils';

export default function UserAvatar({ user, size = 'md' }) {
  const sizeMap = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl',
  };

  const cls = sizeMap[size] || sizeMap.md;
  const initials = getInitials(user?.name);

  if (user?.profileImage) {
    return (
      <img
        src={user.profileImage}
        alt={user.name}
        className={`${cls} rounded-full object-cover shrink-0 ring-2 ring-surface-700`}
      />
    );
  }

  return (
    <div
      className={`${cls} rounded-full bg-brand-700 flex items-center justify-center font-semibold text-white shrink-0`}
      title={user?.name}
    >
      {initials}
    </div>
  );
}
