import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Clock, Users, BookOpen, Award, PlayCircle, FileText, HelpCircle } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { SidebarProvider } from '@/components/ui/sidebar';
import { CoursePreviewContent } from '@/components/CoursePreviewContent';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { courseService } from '@/services/courseService';
import { CourseDetail as CourseDetailType } from '@/types/course';
import { enrollmentService } from '@/services/enrollmentService';
import { Loader2 } from 'lucide-react';

const CourseDetail = () => {
  const { courseId } = useParams();
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [course, setCourse] = useState<CourseDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(false);


  useEffect(() => {
    const fetchCourseAndEnrollment = async () => {
      if (!courseId) return;

      setLoading(true);
      try {
        const data = await courseService.getCourseById(courseId);
        setCourse(data);

        // If logged in, check if already enrolled
        if (isAuthenticated) {
          try {
            const enrollments = await enrollmentService.getMyEnrollments();
            const alreadyEnrolled = enrollments.some(e => e.course_id === Number(courseId));
            setIsEnrolled(alreadyEnrolled);
          } catch (e) {
            console.error("Error checking enrollment", e);
          }
        }
      } catch (err: any) {
        console.error("Failed to fetch course details", err);
        setError("Failed to load course details.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourseAndEnrollment();
  }, [courseId, isAuthenticated]);


  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isEnrolled) {
      navigate(`/learn/${course?.id}`);
      return;
    }

    try {
      setCheckingEnrollment(true);
      await enrollmentService.enroll(Number(courseId));
      toast({
        title: 'Enrolled Successfully!',
        description: `You are now enrolled in ${course?.title}`,
      });
      setIsEnrolled(true);
      navigate(`/learn/${course?.id}`);
    } catch (err: any) {
      toast({
        title: 'Enrollment Failed',
        description: err.message || 'Could not complete enrollment.',
        variant: 'destructive'
      });
    } finally {
      setCheckingEnrollment(false);
    }
  };


  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  if (loading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full flex-col">
          <Header />
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
          <Footer />
        </div>
      </SidebarProvider>
    );
  }

  if (error || !course) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <h1 className="text-2xl font-bold">Course not found</h1>
              <p className="text-muted-foreground mt-2">{error || "The requested course could not be found."}</p>
              <Link to="/">
                <Button className="mt-4">Go back home</Button>
              </Link>
            </div>
          </div>
          <Footer />
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen flex-col w-full">
        <Header />

        <main className="flex-1">
          <div className="container py-12">
            <div className="grid gap-8 lg:grid-cols-3">
              {/* Left Column - Course Info */}
              <div className="lg:col-span-2">
                <CoursePreviewContent course={course} />
              </div>

              {/* Right Column - Enrollment Details */}
              <div className="lg:col-span-1">
                <Card className="sticky top-20">
                  <CardHeader>
                    <CardTitle>{t('enrollmentDetails')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('totalDuration')}</span>
                        <span className="font-semibold">{formatDuration(course.duration)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('totalParts')}</span>
                        <span className="font-semibold">{course.sections?.length || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('courseId')}</span>
                        <span className="font-mono font-semibold">{course.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('instructor')}</span>
                        <span className="font-semibold">{course.instructor?.name}</span>
                      </div>
                    </div>

                    <Separator />

                    <Button onClick={handleEnroll} className="w-full" size="lg" disabled={checkingEnrollment}>
                      {checkingEnrollment ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      {isEnrolled ? "Resume Course" : t('enroll')}
                    </Button>


                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span>✓</span>
                        <span>Lifetime access</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span>✓</span>
                        <span>Certificate of completion</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span>✓</span>
                        <span>Mobile and desktop access</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </SidebarProvider>
  );
};

export default CourseDetail;
