import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { CourseCard } from '@/components/CourseCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { courseService } from '@/services/courseService';
import { Course } from '@/types/course';
import { enrollmentService } from '@/services/enrollmentService';

import { Loader2 } from 'lucide-react';

const Dashboard = () => {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Static enrollment data for demo - using IDs
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<number[]>([]);
  const [inProgressCourseIds, setInProgressCourseIds] = useState<number[]>([]);
  const [completedCourseIds, setCompletedCourseIds] = useState<number[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // 1. Fetch all courses for the discovery section
        const coursesResponse = await courseService.getAllCourses();
        const allFetchedCourses = coursesResponse.data || [];

        // 2. Fetch real enrollments from your API
        const enrollments = await enrollmentService.getMyEnrollments();

        // Extract the course objects from the enrollment records
        const enrolledCourses = enrollments
          .map(e => e.course)
          .filter(Boolean) as Course[];

        // Store both list correctly
        // We'll use courses state to hold ALL courses so Discovery works
        // But we filter enrolled list for the tabs
        setCourses(allFetchedCourses);

        // Map IDs for the existing filter logic in your dashboard
        setEnrolledCourseIds(enrollments.map(e => e.course_id));

        // Filter progress correctly
        const inProgress = enrollments.filter(e => e.progress > 0 && e.progress < 100).map(e => e.course_id);
        const completed = enrollments.filter(e => e.progress === 100).map(e => e.course_id);

        setInProgressCourseIds(inProgress);
        setCompletedCourseIds(completed);

      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchDashboardData();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const enrolledCoursesList = courses.filter(c => enrolledCourseIds.includes(c.id));
  const inProgressCoursesList = courses.filter(c => inProgressCourseIds.includes(c.id));
  const completedCoursesList = courses.filter(c => completedCourseIds.includes(c.id));

  const notStartedCoursesList = enrolledCoursesList.filter(
    (c) => !inProgressCourseIds.includes(c.id) && !completedCourseIds.includes(c.id)
  );

  const discoverCoursesList = courses.filter(c => !enrolledCourseIds.includes(c.id)).slice(0, 3);

  if (loading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
            <div className="max-w-7xl mx-auto space-y-6">
              <div>
                <h1 className="text-3xl font-bold">My Learning Dashboard</h1>
                <p className="text-muted-foreground mt-2">Track your progress and continue learning</p>
              </div>

              <Tabs defaultValue="all" className="space-y-8">
                <TabsList className="grid w-full grid-cols-4 lg:w-auto">
                  <TabsTrigger value="all">All Courses</TabsTrigger>
                  <TabsTrigger value="not-started">{t('notStarted')}</TabsTrigger>
                  <TabsTrigger value="in-progress">{t('onProgress')}</TabsTrigger>
                  <TabsTrigger value="completed">{t('completed')}</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="space-y-4">
                  <h2 className="text-xl font-semibold">All Enrolled Courses</h2>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {enrolledCoursesList.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                  {enrolledCoursesList.length === 0 && (
                    <p className="text-muted-foreground">You are not enrolled in any courses yet.</p>
                  )}
                </TabsContent>

                <TabsContent value="not-started" className="space-y-4">
                  <h2 className="text-xl font-semibold">{t('notStarted')}</h2>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {notStartedCoursesList.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                  {notStartedCoursesList.length === 0 && (
                    <p className="py-8 text-center text-muted-foreground">
                      No courses in this category
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="in-progress" className="space-y-4">
                  <h2 className="text-xl font-semibold">{t('onProgress')}</h2>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {inProgressCoursesList.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="completed" className="space-y-4">
                  <h2 className="text-xl font-semibold">{t('completed')}</h2>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {completedCoursesList.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                </TabsContent>
              </Tabs>

              <div className="mt-12 border-t pt-12">
                <h2 className="mb-6 text-2xl font-bold">Discover More Courses</h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {discoverCoursesList.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;
