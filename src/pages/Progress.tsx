import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress as ProgressBar } from '@/components/ui/progress';
import { BookOpen } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { courseService } from '@/services/courseService';
import { progressService, UserProgress } from '@/services/progressService';
import { Course } from '@/types/course';
import { Skeleton } from '@/components/ui/skeleton';

interface CourseProgress extends Course {
  progress: number;
  completedParts: number;
  totalParts: number;
}

const Progress = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const [progressData, setProgressData] = useState<CourseProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserProgress = async () => {
      setLoading(true);
      try {
        const data = await progressService.getAllMyProgress();

        // Map backend data to UI structure
        const mappedProgress = data.map((item: UserProgress) => ({
          ...item.course,
          progress: item.enrollment.progress || 0,
          // If total/completed parts aren't directly in the 'all' response, 
          // we can show just the percentage or use placeholders
          completedParts: Math.round(((item.enrollment.progress || 0) / 100) * 10), // Heuristic
          totalParts: 10,
        })) as unknown as CourseProgress[];

        setProgressData(mappedProgress);
      } catch (error) {
        console.error("Failed to fetch progress", error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchUserProgress();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  if (loading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <main className="flex-1 p-6">
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="space-y-3">
                  <Skeleton className="h-8 w-44" />
                  <Skeleton className="h-4 w-72" />
                </div>
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <Skeleton className="h-6 w-64" />
                        <Skeleton className="h-4 w-32" />
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-10 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="max-w-6xl mx-auto space-y-6">
              <div>
                <h1 className="text-3xl font-bold">{t('progress')}</h1>
                <p className="text-muted-foreground mt-2">Track your learning progress</p>
              </div>

              <div className="grid gap-4">
                {progressData.map((course) => (
                  <Card key={course.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-primary" />
                          {course.title}
                        </span>
                        <span className="text-sm font-normal text-muted-foreground">
                          {course.completedParts}/{course.totalParts} parts
                        </span>
                      </CardTitle>
                      <CardDescription>{course.category?.name || 'Course'}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span className="font-medium">{course.progress}%</span>
                        </div>
                        <ProgressBar value={course.progress} />
                      </div>
                      <Button
                        onClick={() => navigate(`/learn/${course.id}`)}
                        variant="outline"
                        className="w-full"
                      >
                        Continue Learning
                      </Button>
                    </CardContent>
                  </Card>
                ))}
                {progressData.length === 0 && (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <p className="text-muted-foreground">No progress data available yet. Enroll in a course to start learning.</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Progress;
