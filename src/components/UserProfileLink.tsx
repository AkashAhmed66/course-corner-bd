import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface UserProfileLinkProps {
  userId?: number | string | null;
  name: string;
  className?: string;
}

export const UserProfileLink = ({ userId, name, className }: UserProfileLinkProps) => {
  if (!userId) {
    return <span className={className}>{name}</span>;
  }

  return (
    <Link
      to={`/public-profile/${userId}`}
      className={cn('text-primary hover:underline underline-offset-4 transition-colors', className)}
    >
      {name}
    </Link>
  );
};
