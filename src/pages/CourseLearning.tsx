import { useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle2, Lock } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Quiz } from '@/components/Quiz';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { courses } from '@/data/courses';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';

const CourseLearning = () => {
  const { courseId } = useParams();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const course = courses.find((c) => c.id === courseId);
  const [currentPartIndex, setCurrentPartIndex] = useState(0);
  const [completedParts, setCompletedParts] = useState<string[]>([]);
  const [quizPassed, setQuizPassed] = useState<Record<string, boolean>>({});
  const [showQuiz, setShowQuiz] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (!course) {
    return <Navigate to="/" />;
  }

  const currentPart = course.parts[currentPartIndex];
  const progress = (completedParts.length / course.parts.length) * 100;
  const isLastPart = currentPartIndex === course.parts.length - 1;
  const isFirstPart = currentPartIndex === 0;

  const canAccessPart = (partIndex: number) => {
    if (partIndex === 0) return true;
    const previousPart = course.parts[partIndex - 1];
    return !previousPart.hasQuiz || quizPassed[previousPart.id];
  };

  const handleNextPart = () => {
    if (!isLastPart && canAccessPart(currentPartIndex + 1)) {
      if (!completedParts.includes(currentPart.id)) {
        setCompletedParts([...completedParts, currentPart.id]);
      }
      setCurrentPartIndex(currentPartIndex + 1);
    }
  };

  const handlePreviousPart = () => {
    if (!isFirstPart) {
      setCurrentPartIndex(currentPartIndex - 1);
    }
  };

  const handleTakeQuiz = () => {
    setShowQuiz(true);
  };

  const handleQuizComplete = (passed: boolean) => {
    if (passed) {
      setQuizPassed({ ...quizPassed, [currentPart.id]: true });
      toast({
        title: 'Quiz Passed!',
        description: 'You can now proceed to the next part.',
      });
    } else {
      toast({
        title: 'Quiz Not Passed',
        description: 'Please review the material and try again.',
        variant: 'destructive',
      });
    }
    setShowQuiz(false);
  };

  const handleCompleteCourse = () => {
    if (!completedParts.includes(currentPart.id)) {
      setCompletedParts([...completedParts, currentPart.id]);
    }
    navigate(`/certificate/${courseId}`);
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <div className="flex flex-1 w-full">
          <AppSidebar />

          <main className="flex-1 w-full">
            <div className="border-b bg-muted/50 py-6">
              <div className="container flex items-center gap-4">
                <SidebarTrigger />
                <div className="flex-1">
                  <h1 className="mb-2 text-2xl font-bold">{course.title}</h1>
                  <div className="flex items-center gap-4">
                    <Progress value={progress} className="flex-1" />
                    <span className="text-sm text-muted-foreground">
                      {Math.round(progress)}% Complete
                    </span>
                  </div>
                </div>
              </div>
            </div>

        <div className="container py-8">
          <div className="grid gap-8 lg:grid-cols-4">
            {/* Left Sidebar - Parts List */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Course Parts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {course.parts.map((part, index) => {
                    const isCompleted = completedParts.includes(part.id);
                    const isCurrent = index === currentPartIndex;
                    const isLocked = !canAccessPart(index);

                    return (
                      <button
                        key={part.id}
                        onClick={() => !isLocked && setCurrentPartIndex(index)}
                        disabled={isLocked}
                        className={`w-full rounded-lg border p-3 text-left transition-colors ${
                          isCurrent
                            ? 'border-primary bg-primary/5'
                            : isLocked
                            ? 'cursor-not-allowed opacity-50'
                            : 'hover:bg-muted'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5">
                            {isCompleted ? (
                              <CheckCircle2 className="h-5 w-5 text-green-600" />
                            ) : isLocked ? (
                              <Lock className="h-5 w-5 text-muted-foreground" />
                            ) : (
                              <div className="h-5 w-5 rounded-full border-2" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="mb-1 text-sm font-medium">{part.title}</p>
                            <p className="text-xs text-muted-foreground">{part.duration}</p>
                            {part.hasQuiz && (
                              <Badge variant="secondary" className="mt-1 text-xs">
                                Quiz
                              </Badge>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </CardContent>
              </Card>
            </div>

            {/* Right Content - Part Details */}
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <div className="mb-2">
                    <Badge>
                      Part {currentPartIndex + 1} of {course.parts.length}
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl">{currentPart.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{currentPart.duration}</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {currentPart.imageUrl && (
                    <img
                      src={currentPart.imageUrl}
                      alt={currentPart.title}
                      className="w-full rounded-lg"
                    />
                  )}

                  {currentPart.videoUrl && (
                    <div className="aspect-video w-full overflow-hidden rounded-lg bg-muted">
                      <video controls className="h-full w-full">
                        <source src={currentPart.videoUrl} />
                      </video>
                    </div>
                  )}

                  <div className="prose max-w-none">
                    <p className="text-muted-foreground">{currentPart.content}</p>
                  </div>

                  {currentPart.hasQuiz && !quizPassed[currentPart.id] && !showQuiz && (
                    <Card className="border-accent bg-accent/5">
                      <CardContent className="p-6">
                        <h3 className="mb-2 font-semibold">{t('quizRequired')}</h3>
                        <p className="mb-4 text-sm text-muted-foreground">
                          Complete the quiz to unlock the next part and continue your learning journey.
                        </p>
                        <Button onClick={handleTakeQuiz}>{t('takeQuiz')}</Button>
                      </CardContent>
                    </Card>
                  )}

                  {showQuiz && currentPart.quiz && (
                    <Quiz
                      questions={currentPart.quiz}
                      onComplete={handleQuizComplete}
                    />
                  )}

                  <div className="flex items-center justify-between border-t pt-6">
                    <Button
                      variant="outline"
                      onClick={handlePreviousPart}
                      disabled={isFirstPart}
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      {t('previousPart')}
                    </Button>

                    {isLastPart ? (
                      <Button onClick={handleCompleteCourse}>
                        Complete Course
                        <CheckCircle2 className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        onClick={handleNextPart}
                        disabled={!canAccessPart(currentPartIndex + 1)}
                      >
                        {t('nextPart')}
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
    </SidebarProvider>
  );
};

export default CourseLearning;
