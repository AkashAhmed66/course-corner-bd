import { Link } from 'react-router-dom';
import { Clock, Users, Star } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Course } from '@/types/course';

interface CourseCardProps {
  course: Course;
}

export const CourseCard = ({ course }: CourseCardProps) => {
  // Helper to format duration (minutes to hours/min)
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  return (
    <Link to={`/course/${course.id}`}>
      <Card className="group overflow-hidden transition-all hover:shadow-lg h-full flex flex-col">
        <div className="relative aspect-video overflow-hidden">
          <img
            src={course.thumbnail}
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
        <CardFooter className="border-t p-4">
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

            {course.total_students !== undefined && (
              <span className="text-sm text-muted-foreground">
                ({course.total_students} students)
              </span>
            )}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
};
