import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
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
import { favoriteService } from '@/services/favoriteService';

import { Skeleton } from '@/components/ui/skeleton';
import { CourseGridSkeleton } from '@/components/loading/PageSkeletons';

const Dashboard = () => {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const { data: dashboardData, isPending: loading } = useQuery({
    queryKey: ['dashboard', 'me'],
    enabled: isAuthenticated,
    queryFn: async () => {
      const [coursesResponse, favoriteCourses, enrollments] = await Promise.all([
        courseService.getAllCourses(),
        favoriteService.getFavorites(),
        enrollmentService.getMyEnrollments(),
      ]);

      const allFetchedCourses = coursesResponse.data || [];
      const favoriteCourseIds = new Set(favoriteCourses.map((course) => course.id));
      const courses = allFetchedCourses.map((course) => ({
        ...course,
        is_favorited: favoriteCourseIds.has(course.id),
      }));

      const enrolledCourseIds = enrollments.map((e) => e.course_id);
      const inProgressCourseIds = enrollments.filter((e) => e.progress > 0 && e.progress < 100).map((e) => e.course_id);
      const completedCourseIds = enrollments.filter((e) => e.progress === 100).map((e) => e.course_id);

      return {
        courses,
        enrolledCourseIds,
        inProgressCourseIds,
        completedCourseIds,
      };
    },
  });

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const courses = dashboardData?.courses || [];
  const enrolledCourseIds = dashboardData?.enrolledCourseIds || [];
  const inProgressCourseIds = dashboardData?.inProgressCourseIds || [];
  const completedCourseIds = dashboardData?.completedCourseIds || [];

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
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <main className="flex-1 p-6">
              <div className="max-w-7xl mx-auto space-y-8">
                <div className="space-y-3">
                  <Skeleton className="h-8 w-72" />
                  <Skeleton className="h-4 w-80" />
                </div>
                <Skeleton className="h-10 w-full max-w-xl" />
                <CourseGridSkeleton count={6} />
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
                  {inProgressCoursesList.length === 0 && (
                    <p className="py-8 text-center text-muted-foreground">
                      No courses in progress right now.
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="completed" className="space-y-4">
                  <h2 className="text-xl font-semibold">{t('completed')}</h2>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {completedCoursesList.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                  {completedCoursesList.length === 0 && (
                    <p className="py-8 text-center text-muted-foreground">
                      You have not completed any courses yet.
                    </p>
                  )}
                </TabsContent>
              </Tabs>

              <div className="mt-12 border-t pt-12">
                <h2 className="mb-6 text-2xl font-bold">Discover More Courses</h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {discoverCoursesList.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
                {discoverCoursesList.length === 0 && (
                  <p className="py-8 text-center text-muted-foreground">
                    No new courses available to discover right now.
                  </p>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;
