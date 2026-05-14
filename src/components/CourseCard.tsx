import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Users, Star, Heart } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { favoriteService } from '@/services/favoriteService';
import { Course } from '@/types/course';
import { useQueryClient } from '@tanstack/react-query';
import { resolveAssetUrl } from '@/lib/asset';

interface CourseCardProps {
  course: Course;
  onFavoriteChange?: (courseId: number, isFavorite: boolean) => void;
}

export const CourseCard = ({ course, onFavoriteChange }: CourseCardProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isFavorite, setIsFavorite] = useState<boolean>(!!course.is_favorited);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);

  useEffect(() => {
    setIsFavorite(!!course.is_favorited);
  }, [course.id, course.is_favorited]);

  // Helper to format duration (minutes to hours/min)
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  const handleFavoriteToggle = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isFavoriteLoading) {
      return;
    }

    const nextFavoriteState = !isFavorite;

    try {
      setIsFavoriteLoading(true);
      setIsFavorite(nextFavoriteState);

      if (nextFavoriteState) {
        const response = await favoriteService.addToFavorites(course.id);
        setIsFavorite(!!response.is_favorited);
        onFavoriteChange?.(course.id, true);
      } else {
        await favoriteService.removeFromFavorites(course.id);
        setIsFavorite(false);
        onFavoriteChange?.(course.id, false);
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['favorites', 'me'] }),
        queryClient.invalidateQueries({ queryKey: ['courses', 'public'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'me'] }),
      ]);
    } catch (error: any) {
      setIsFavorite(isFavorite);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update favorites.',
        variant: 'destructive',
      });
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  return (
    <Link to={`/course/${course.id}`}>
      <Card className="group overflow-hidden transition-all hover:shadow-lg h-full flex flex-col">
        <div className="relative aspect-video overflow-hidden">
          <img
            src={resolveAssetUrl(course.thumbnail)}
            alt={course.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
            onError={(e) => {
              // Fallback if image fails
              (e.target as HTMLImageElement).src = 'https://placehold.co/600x400?text=No+Image';
            }}
          />
          <Badge className="absolute right-2 top-2 bg-background/90 text-foreground">
            {course.category?.name || 'Uncategorized'}
          </Badge>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            onClick={handleFavoriteToggle}
            onMouseDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
            disabled={isFavoriteLoading}
            className="absolute left-2 top-2 h-8 w-8 bg-background/90 hover:bg-background"
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-foreground'}`} />
          </Button>
        </div>
        <CardContent className="p-4 flex-1">
          <h3 className="mb-2 line-clamp-2 font-semibold group-hover:text-primary">
            {course.title}
          </h3>
          <p className="mb-3 text-sm text-muted-foreground">
            by {course.instructor?.name || 'Unknown Instructor'}
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{formatDuration(course.duration)}</span>
            </div>
            {course.total_students !== undefined && (
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{course.total_students.toLocaleString()}</span>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="border-t p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-1">
              {/* Rating is optional/string in new type, might be missing in list */}
              {course.average_rating ? (
                <>
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{Number(course.average_rating).toFixed(1)}</span>
                </>
              ) : (
                <span className="text-sm text-muted-foreground">New</span>
              )}
            </div>
            <div className="text-lg font-bold text-primary">
              ${Number(course.price || 0).toFixed(2)}
            </div>
          </div>
          {course.total_students !== undefined && (
            <span className="text-xs text-muted-foreground">
              {course.total_students} students
            </span>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
};
