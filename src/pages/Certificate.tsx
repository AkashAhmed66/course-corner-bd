import { useEffect, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { Award, Download, Loader2 } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { courseService } from '@/services/courseService';
import { CourseDetail } from '@/types/course';
import { Skeleton } from '@/components/ui/skeleton';

const Certificate = () => {
  const { courseId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseId) return;
      setLoading(true);
      try {
        const data = await courseService.getCourseById(courseId);
        setCourse(data);
      } catch (error) {
        console.error("Failed to fetch course for certificate", error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchCourse();
    }
  }, [courseId, isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (loading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <main className="flex-1 bg-muted/50">
              <div className="container py-16">
                <div className="mx-auto max-w-4xl text-center space-y-8">
                  <Skeleton className="h-20 w-20 rounded-full mx-auto" />
                  <Skeleton className="h-10 w-72 mx-auto" />
                  <Skeleton className="h-6 w-96 mx-auto" />
                  <Card className="overflow-hidden border-2 border-primary/20 shadow-xl">
                    <CardContent className="p-12 space-y-5">
                      <Skeleton className="h-8 w-64 mx-auto" />
                      <Skeleton className="h-5 w-80 mx-auto" />
                      <Skeleton className="h-5 w-72 mx-auto" />
                      <Skeleton className="h-5 w-56 mx-auto" />
                    </CardContent>
                  </Card>
                </div>
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  if (!course) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <div className="flex-1 flex items-center justify-center flex-col gap-4">
              <p className="text-xl">Certificate not found</p>
              <Link to="/dashboard">
                <Button>Return to Dashboard</Button>
              </Link>
            </div>
            <Footer />
          </div>
        </div>
      </SidebarProvider>
    );
  }

  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownload = () => {
    // In a real app, this would generate and download a PDF
    alert('Certificate download would start here!');
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />

          <main className="flex-1 bg-muted/50">
            <div className="container py-16">
              <div className="mx-auto max-w-4xl text-center">
                <div className="mb-8 flex justify-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary">
                    <Award className="h-10 w-10 text-white" />
                  </div>
                </div>

                <h1 className="mb-4 text-4xl font-bold">{t('congratulations')}</h1>
                <p className="mb-12 text-xl text-muted-foreground">
                  {t('completedCourse')}: <strong>{course.title}</strong>
                </p>

                {/* Certificate Card */}
                <Card className="overflow-hidden border-2 border-primary/20 shadow-xl">
                  <CardContent className="p-0">
                    <div className="relative bg-gradient-to-br from-background to-muted p-12">
                    {/* Decorative Border */}
                    <div className="absolute inset-4 border-2 border-dashed border-primary/20" />

                    {/* Certificate Content */}
                    <div className="relative space-y-6">
                      <div className="mb-8 flex justify-center">
                        <Award className="h-16 w-16 text-primary" />
                      </div>

                      <h2 className="text-3xl font-bold">{t('certificateTitle')}</h2>

                      <div className="space-y-2">
                        <p className="text-muted-foreground">This is to certify that</p>
                        <p className="text-3xl font-bold">{user?.name}</p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-muted-foreground">has successfully completed</p>
                        <p className="text-2xl font-semibold">{course.title}</p>
                      </div>

                      <div className="flex items-center justify-center gap-12 pt-8">
                        <div className="text-center">
                          <div className="mb-2 h-px w-32 bg-border" />
                          <p className="text-sm text-muted-foreground">Instructor</p>
                          <p className="font-medium">{course.instructor?.name}</p>
                        </div>
                        <div className="text-center">
                          <div className="mb-2 h-px w-32 bg-border" />
                          <p className="text-sm text-muted-foreground">Date</p>
                          <p className="font-medium">{currentDate}</p>
                        </div>
                      </div>

                      <div className="pt-6">
                        <p className="font-mono text-sm text-muted-foreground">
                          Certificate ID: {course.id}-{user?.id}
                        </p>
                      </div>
                    </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="mt-8 flex flex-wrap justify-center gap-4">
                  <Button size="lg" onClick={handleDownload}>
                    <Download className="mr-2 h-4 w-4" />
                    {t('downloadCertificate')}
                  </Button>
                  <Link to="/dashboard">
                    <Button size="lg" variant="outline">
                      Back to Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </main>

          <Footer />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Certificate;
