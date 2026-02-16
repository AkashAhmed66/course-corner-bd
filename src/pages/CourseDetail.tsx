import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Clock, Users, BookOpen, Award, PlayCircle, FileText, HelpCircle } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { courseService } from '@/services/courseService';
import { CourseDetail as CourseDetailType } from '@/types/course';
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

  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseId) return;

      setLoading(true);
      try {
        const data = await courseService.getCourseById(courseId);
        setCourse(data);
      } catch (err: any) {
        console.error("Failed to fetch course details", err);
        setError("Failed to load course details.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  const handleEnroll = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toast({
      title: 'Enrolled Successfully!',
      description: `You are now enrolled in ${course?.title}`,
    });
    // For now assuming learning page expects ID
    if (course) navigate(`/learn/${course.id}`);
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
          {/* Hero Image */}
          <div className="relative h-[400px] w-full overflow-hidden">
            <img
              src={course.thumbnail}
              alt={course.title}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://placehold.co/1200x400?text=Course+Image';
              }}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          </div>

          <div className="container py-12">
            <div className="grid gap-8 lg:grid-cols-3">
              {/* Left Column - Course Info */}
              <div className="lg:col-span-2">
                <div className="mb-4">
                  <Badge className="mb-4">{course.category?.name}</Badge>
                  <h1 className="mb-4 text-4xl font-bold">{course.title}</h1>
                  <p className="text-lg text-muted-foreground">by {course.instructor?.name}</p>
                </div>

                <div className="mb-8 flex flex-wrap gap-6">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <span>{formatDuration(course.duration)}</span>
                  </div>
                  {course.total_students !== undefined && (
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-muted-foreground" />
                      <span>{course.total_students.toLocaleString()} students</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-muted-foreground" />
                    <span>{course.sections?.length || 0} sections</span>
                  </div>
                  {course.average_rating && (
                    <div className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-muted-foreground" />
                      <span>{Number(course.average_rating).toFixed(1)} rating</span>
                    </div>
                  )}
                </div>

                <Separator className="my-8" />

                {/* Course Description */}
                <section className="mb-8">
                  <h2 className="mb-4 text-2xl font-bold">{t('courseDetails')}</h2>
                  <div className="prose max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: course.description }} />
                </section>

                {/* Course What you will learn */}
                {course.what_you_will_learn && (
                  <section className="mb-8">
                    <h2 className="mb-4 text-2xl font-bold">What You Will Learn</h2>
                    <div className="prose max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: course.what_you_will_learn }} />
                  </section>
                )}

                {/* Course Content / Sections */}
                <section>
                  <h2 className="mb-4 text-2xl font-bold">{t('courseParts')}</h2>
                  <div className="space-y-4">
                    <Accordion type="single" collapsible className="w-full">
                      {course.sections?.map((section, index) => (
                        <AccordionItem key={section.id} value={`section-${section.id}`}>
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center gap-2 text-left">
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                {index + 1}
                              </span>
                              <span>{section.title}</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-2 pt-2">
                              {section.lessons?.map((lesson) => (
                                <div key={lesson.id} className="flex items-center justify-between rounded-md p-2 hover:bg-muted/50">
                                  <div className="flex items-center gap-3">
                                    {lesson.type === 'video' ? <PlayCircle className="h-4 w-4 text-blue-500" /> :
                                      lesson.type === 'quiz' ? <HelpCircle className="h-4 w-4 text-orange-500" /> :
                                        <FileText className="h-4 w-4 text-green-500" />}
                                    <span className="text-sm font-medium">{lesson.title}</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground">{formatDuration(lesson.duration)}</span>
                                </div>
                              ))}
                              {(!section.lessons || section.lessons.length === 0) && (
                                <p className="text-sm text-muted-foreground italic pl-9">No lessons yet.</p>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>

                    {(!course.sections || course.sections.length === 0) && (
                      <p className="text-muted-foreground">Course content is being updated.</p>
                    )}
                  </div>
                </section>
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

                    <Button onClick={handleEnroll} className="w-full" size="lg">
                      {t('enroll')}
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
