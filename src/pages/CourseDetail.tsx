import { useParams, useNavigate, Link } from 'react-router-dom';
import { Clock, Users, BookOpen, Award } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { SidebarProvider } from '@/components/ui/sidebar';
import { courses } from '@/data/courses';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const CourseDetail = () => {
  const { courseId } = useParams();
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const course = courses.find((c) => c.id === courseId);

  if (!course) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <h1 className="text-2xl font-bold">Course not found</h1>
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

  const handleEnroll = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toast({
      title: 'Enrolled Successfully!',
      description: `You are now enrolled in ${course.title}`,
    });
    navigate(`/learn/${course.id}`);
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen flex-col">
        <Header />

      <main className="flex-1">
        {/* Hero Image */}
        <div className="relative h-[400px] w-full overflow-hidden">
          <img
            src={course.imageUrl}
            alt={course.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>

        <div className="container py-12">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left Column - Course Info */}
            <div className="lg:col-span-2">
              <div className="mb-4">
                <Badge className="mb-4">{course.category}</Badge>
                <h1 className="mb-4 text-4xl font-bold">{course.title}</h1>
                <p className="text-lg text-muted-foreground">by {course.instructor}</p>
              </div>

              <div className="mb-8 flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <span>{course.studentsEnrolled.toLocaleString()} students</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-muted-foreground" />
                  <span>{course.parts.length} parts</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-muted-foreground" />
                  <span>{course.rating} rating</span>
                </div>
              </div>

              <Separator className="my-8" />

              {/* Course Description */}
              <section className="mb-8">
                <h2 className="mb-4 text-2xl font-bold">{t('courseDetails')}</h2>
                <p className="text-muted-foreground">{course.description}</p>
              </section>

              {/* Course Summary */}
              <section className="mb-8">
                <h2 className="mb-4 text-2xl font-bold">{t('courseSummary')}</h2>
                <p className="text-muted-foreground">{course.summary}</p>
              </section>

              {/* Course Parts */}
              <section>
                <h2 className="mb-4 text-2xl font-bold">{t('courseParts')}</h2>
                <div className="space-y-4">
                  {course.parts.map((part, index) => (
                    <Card key={part.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">
                            {index + 1}
                          </span>
                          {part.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="mb-2 text-sm text-muted-foreground">{part.content}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-muted-foreground">{part.duration}</span>
                          {part.hasQuiz && (
                            <Badge variant="secondary">Includes Quiz</Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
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
                      <span className="font-semibold">{course.duration}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('totalParts')}</span>
                      <span className="font-semibold">{course.parts.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('courseId')}</span>
                      <span className="font-mono font-semibold">{course.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('instructor')}</span>
                      <span className="font-semibold">{course.instructor}</span>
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
