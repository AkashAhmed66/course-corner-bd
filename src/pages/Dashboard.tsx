import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { CourseCard } from '@/components/CourseCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { courses } from '@/data/courses';

const Dashboard = () => {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  // Static enrollment data for demo
  const [enrolledCourses] = useState([courses[0].id, courses[1].id]);
  const [inProgressCourses] = useState([courses[0].id]);
  const [completedCourses] = useState([courses[1].id]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const notStartedCourses = enrolledCourses.filter(
    (id) => !inProgressCourses.includes(id) && !completedCourses.includes(id)
  );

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
                    {courses
                      .filter((course) => enrolledCourses.includes(course.id))
                      .map((course) => (
                        <CourseCard key={course.id} course={course} />
                      ))}
                  </div>
                </TabsContent>

                <TabsContent value="not-started" className="space-y-4">
                  <h2 className="text-xl font-semibold">{t('notStarted')}</h2>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {courses
                      .filter((course) => notStartedCourses.includes(course.id))
                      .map((course) => (
                        <CourseCard key={course.id} course={course} />
                      ))}
                  </div>
                  {notStartedCourses.length === 0 && (
                    <p className="py-8 text-center text-muted-foreground">
                      No courses in this category
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="in-progress" className="space-y-4">
                  <h2 className="text-xl font-semibold">{t('onProgress')}</h2>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {courses
                      .filter((course) => inProgressCourses.includes(course.id))
                      .map((course) => (
                        <CourseCard key={course.id} course={course} />
                      ))}
                  </div>
                </TabsContent>

                <TabsContent value="completed" className="space-y-4">
                  <h2 className="text-xl font-semibold">{t('completed')}</h2>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {courses
                      .filter((course) => completedCourses.includes(course.id))
                      .map((course) => (
                        <CourseCard key={course.id} course={course} />
                      ))}
                  </div>
                </TabsContent>
              </Tabs>

              <div className="mt-12 border-t pt-12">
                <h2 className="mb-6 text-2xl font-bold">Discover More Courses</h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {courses
                    .filter((course) => !enrolledCourses.includes(course.id))
                    .slice(0, 3)
                    .map((course) => (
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
