import { Link } from 'react-router-dom';
import { Clock, Users, Star } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Course } from '@/data/courses';

interface CourseCardProps {
  course: Course;
}

export const CourseCard = ({ course }: CourseCardProps) => {
  return (
    <Link to={`/course/${course.id}`}>
      <Card className="group overflow-hidden transition-all hover:shadow-lg">
        <div className="relative aspect-video overflow-hidden">
          <img
            src={course.imageUrl}
            alt={course.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
          <Badge className="absolute right-2 top-2 bg-background/90 text-foreground">
            {course.category}
          </Badge>
        </div>
        <CardContent className="p-4">
          <h3 className="mb-2 line-clamp-2 font-semibold group-hover:text-primary">
            {course.title}
          </h3>
          <p className="mb-3 text-sm text-muted-foreground">
            by {course.instructor}
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{course.duration}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{course.studentsEnrolled.toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t p-4">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold">{course.rating}</span>
            <span className="text-sm text-muted-foreground">
              ({course.studentsEnrolled} students)
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
};
