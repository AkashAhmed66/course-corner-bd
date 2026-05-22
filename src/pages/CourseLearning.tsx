import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Navigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle2, PlayCircle, FileText, HelpCircle } from 'lucide-react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { courseService } from '@/services/courseService';
import { progressService, CompleteLessonResponse } from '@/services/progressService';
import { CourseDetail, Lesson } from '@/types/course';
import { Loader2 } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Quiz } from '@/components/Quiz';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { resolveAssetUrl } from '@/lib/asset';
const STORAGE_BASE_URL = import.meta.env.VITE_STORAGE_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api').replace(/\/api\/?$/, '');

const CourseLearning = () => {
  const { courseId } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const isPreviewMode = searchParams.get('preview') === '1' || searchParams.get('mode') === 'preview';

  const [currentLessonId, setCurrentLessonId] = useState<number | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<number[]>([]);
  const [progressPercentage, setProgressPercentage] = useState<number>(0);
  const [isCompletingCourse, setIsCompletingCourse] = useState(false);

  const { data: course, isPending: isCoursePending } = useQuery<CourseDetail>({
    queryKey: ['courses', 'detail', courseId],
    enabled: isAuthenticated && !!courseId,
    queryFn: () => courseService.getCourseById(courseId as string),
  });

  const { data: progressData, isPending: isProgressPending } = useQuery({
    queryKey: ['progress', 'course', courseId],
    enabled: isAuthenticated && !!courseId && !isPreviewMode,
    queryFn: () => progressService.getCourseProgress(courseId as string),
  });

  const allLessons = useMemo(() => {
    if (!course?.sections) return [];
    return course.sections.flatMap((section) => section.lessons || []);
  }, [course]);

  const currentLessonIndex = useMemo(() => {
    return allLessons.findIndex((lesson) => lesson.id === currentLessonId);
  }, [allLessons, currentLessonId]);

  const currentLesson = allLessons[currentLessonIndex];
  const progress = useMemo(() => progressPercentage, [progressPercentage]);

  useEffect(() => {
    if (!course || currentLessonId) return;
    const firstLessonId = course.sections?.[0]?.lessons?.[0]?.id;
    if (firstLessonId) {
      setCurrentLessonId(firstLessonId);
    }
  }, [course, currentLessonId]);

  useEffect(() => {
    if (isPreviewMode) {
      setCompletedLessonIds([]);
      setProgressPercentage(0);
      return;
    }

    if (progressData) {
      setCompletedLessonIds(progressData.completed_lesson_ids || []);
      setProgressPercentage(progressData.progress_percentage || 0);
    }
  }, [isPreviewMode, progressData]);

  useEffect(() => {
    if (!isCoursePending && !course) {
      toast({
        title: 'Error',
        description: 'Failed to load course content.',
        variant: 'destructive',
      });
    }
  }, [course, isCoursePending, toast]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (isCoursePending || (!isPreviewMode && isProgressPending)) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <div className="hidden lg:flex flex-col w-80 border-r bg-muted/10 h-screen sticky top-0 overflow-y-auto p-4 gap-4">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-2 w-full" />
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
          <div className="flex-1 flex flex-col min-w-0">
            <Header />
            <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-6">
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-[420px] w-full rounded-lg" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-10 w-28" />
                <Skeleton className="h-10 w-28" />
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  if (!course) {
    return <Navigate to="/dashboard" />;
  }

  const getLessonVideoUrl = (lesson: Lesson) => {
    const raw = lesson.video_url || lesson.video_file_url || null;
    return raw ? resolveAssetUrl(raw) : null;
  };

  const toYouTubeEmbedUrl = (rawUrl: string) => {
    try {
      const parsed = new URL(rawUrl);
      const host = parsed.hostname.toLowerCase().replace('www.', '');

      let videoId = '';
      if (host === 'youtu.be') {
        videoId = parsed.pathname.slice(1);
      } else if (host.includes('youtube.com')) {
        if (parsed.pathname.startsWith('/watch')) {
          videoId = parsed.searchParams.get('v') || '';
        } else if (parsed.pathname.startsWith('/shorts/')) {
          videoId = parsed.pathname.split('/')[2] || '';
        } else if (parsed.pathname.startsWith('/embed/')) {
          videoId = parsed.pathname.split('/')[2] || '';
        }
      }

      if (!videoId) return rawUrl;

      const startParam = parsed.searchParams.get('t') || parsed.searchParams.get('start');
      const start = startParam ? Number(String(startParam).replace(/[^\d]/g, '')) : 0;
      const startQuery = start > 0 ? `?start=${start}` : '';

      return `https://www.youtube.com/embed/${videoId}${startQuery}`;
    } catch {
      return rawUrl;
    }
  };

  const getEffectiveType = (lesson: Lesson): 'article' | 'resource' | 'quiz' => {
    return lesson.type === 'video' ? 'resource' : (lesson.type as 'article' | 'resource' | 'quiz');
  };

  const getEffectiveResourceType = (lesson: Lesson): 'pdf' | 'pptx' | 'video_link' | 'video_file' | null => {
    if (lesson.resource_type) return lesson.resource_type as 'pdf' | 'pptx' | 'video_link' | 'video_file';
    if (lesson.video_file_url) return 'video_file';
    if (lesson.video_url) return 'video_link';
    if (lesson.pptx_file_url) return 'pptx';
    if (lesson.pdf_file_url) return 'pdf';
    return null;
  };

  const markLessonComplete = async (lessonId: number) => {
    if (completedLessonIds.includes(lessonId)) return;

    if (isPreviewMode) {
      setCompletedLessonIds((previous) => [...previous, lessonId]);
      return;
    }

    try {
      const response = await progressService.completeLesson(lessonId);
      const newProgress = response.course_progress;
      if (newProgress !== undefined) {
        setProgressPercentage(newProgress);
      }
      setCompletedLessonIds((previous) => [...previous, lessonId]);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['progress', 'me'] }),
        queryClient.invalidateQueries({ queryKey: ['progress', 'course', courseId] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'me'] }),
        queryClient.invalidateQueries({ queryKey: ['certificate', courseId] }),
        queryClient.invalidateQueries({ queryKey: ['certificates', 'me'] }),
      ]);
      return response;
    } catch (error) {
      console.error('Failed to mark lesson as complete', error);
      return null;
    }
  };

  const handleNextLesson = async () => {
    if (currentLessonIndex < allLessons.length - 1) {
      const nextLesson = allLessons[currentLessonIndex + 1];
      if (currentLesson) {
        await markLessonComplete(currentLesson.id);
      }
      setCurrentLessonId(nextLesson.id);
    }
  };

  const handlePreviousLesson = () => {
    if (currentLessonIndex > 0) {
      const prevLesson = allLessons[currentLessonIndex - 1];
      setCurrentLessonId(prevLesson.id);
    }
  };

  const handleLessonSelect = (lessonId: number) => {
    setCurrentLessonId(lessonId);
  };

  const handleCompleteCourse = async () => {
    if (isPreviewMode) {
      return;
    }

    if (currentLesson) {
      setIsCompletingCourse(true);

      try {
        toast({
          title: 'Generating certificate',
          description: 'Please wait while we create and save your certificate.',
        });

        const completionResponse = await markLessonComplete(currentLesson.id);

        if (completionResponse?.certificate) {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: ['certificate', courseId] }),
            queryClient.invalidateQueries({ queryKey: ['certificates', 'me'] }),
          ]);
        }

        toast({
          title: '🎉 Course Completed!',
          description: 'Your certificate is ready.',
        });

        navigate(`/certificate/${courseId}`);
        return;
      } catch (error) {
        toast({
          title: 'Course completed',
          description: 'The certificate is still being prepared. Please open the certificate page shortly.',
          variant: 'destructive',
        });
        navigate(`/certificate/${courseId}`);
        return;
      } finally {
        setIsCompletingCourse(false);
      }
    }
  };

  const isFirstLesson = currentLessonIndex === 0;
  const isLastLesson = currentLessonIndex === allLessons.length - 1;

  const renderFilePreview = (url: string, type: 'pdf' | 'pptx' | 'file', label: string) => {
    if (!url) return null;

    
    if (type === 'pdf') {
      return (
        <embed
          src={url}
          type="application/pdf"
          className="h-[540px] w-full rounded-lg border bg-white"
          title={label}
        />
      );
    }

    if (type === 'pptx') {
      return (
        <iframe
          src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`}
          className="h-[540px] w-full rounded-lg border bg-white"
          title={label}
        />
      );
    }

    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center rounded-md border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5"
      >
        Open file
      </a>
    );
  };

  const renderContent = (lesson: Lesson) => {
    const effectiveType = getEffectiveType(lesson);

    switch (effectiveType) {
      case 'resource': {
        const videoUrl = getLessonVideoUrl(lesson);
        const resourceType = getEffectiveResourceType(lesson);

        const resolvedPdfUrl = lesson.pdf_file_url ? STORAGE_BASE_URL + "/storage/" + lesson.pdf_file_url : null;
        const resolvedPptxUrl = lesson.pptx_file_url ? STORAGE_BASE_URL + "/storage/" + lesson.pptx_file_url : null;
        const resolvedAttachmentUrl = lesson.attachment_file_url ? STORAGE_BASE_URL + "/storage/" + lesson.attachment_file_url : null;

        const renderPrimaryResource = () => {
          switch (resourceType) {
            case 'video_link':
            case 'video_file':
              if (!videoUrl) {
                return (
                  <div className="aspect-video w-full flex items-center justify-center bg-muted rounded-lg">
                    <p className="text-muted-foreground">Video content unavailable</p>
                  </div>
                );
              }

              return (
                <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                  {videoUrl.includes('youtube') || videoUrl.includes('youtu.be') ? (
                    <iframe
                      src={toYouTubeEmbedUrl(videoUrl)}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      title={lesson.title}
                    />
                  ) : (
                    <video controls className="h-full w-full">
                      <source src={videoUrl} />
                      Your browser does not support the video tag.
                    </video>
                  )}
                </div>
              );

            case 'pdf':
              return resolvedPdfUrl ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium">PDF</p>
                  {renderFilePreview(resolvedPdfUrl, 'pdf', `${lesson.title}-pdf`)}
                </div>
              ) : (
                <div className="rounded-lg border bg-muted/20 p-4 text-sm text-muted-foreground">PDF file unavailable</div>
              );

            case 'pptx':
              return resolvedPptxUrl ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium">PPTX</p>
                  {renderFilePreview(resolvedPptxUrl, 'pptx', `${lesson.title}-pptx`)}
                </div>
              ) : (
                <div className="rounded-lg border bg-muted/20 p-4 text-sm text-muted-foreground">PPTX file unavailable</div>
              );

            default:
              return (
                <div className="rounded-lg border bg-muted/20 p-4 text-sm text-muted-foreground">
                  No resource content available for this lesson.
                </div>
              );
          }
        };

        return (
          <div className="space-y-4">
            {renderPrimaryResource()}

            {resolvedAttachmentUrl && (
              <div className="space-y-3 rounded-lg border bg-muted/20 p-4">
                <h3 className="text-lg font-semibold">Lesson Resources</h3>
                {resolvedAttachmentUrl && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Attachment</p>
                    {renderFilePreview(resolvedAttachmentUrl, 'file', `${lesson.title}-attachment`)}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      }
      case 'quiz':
        if (lesson.quiz_questions && lesson.quiz_questions.length > 0) {
          return (
            <Quiz
              questions={lesson.quiz_questions}
              onComplete={async (passed) => {
                toast({
                  title: passed ? 'Quiz Passed!' : 'Quiz Failed',
                  description: passed
                    ? 'You have completed the quiz successfully.'
                    : 'Try again to unlock the next lesson.',
                });

                if (passed) {
                  await markLessonComplete(lesson.id);
                }
              }}
            />
          );
        }

        return (
          <Card>
            <CardHeader>
              <CardTitle>Quiz: {lesson.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="py-8 text-center space-y-4">
                <HelpCircle className="h-12 w-12 mx-auto text-muted-foreground" />
                <p>{lesson.content}</p>
                <p className="text-sm text-muted-foreground">Quiz questions are not configured for this lesson yet.</p>
                <Button
                  onClick={async () => {
                    toast({ title: 'Quiz Passed!', description: 'You have completed this quiz.' });
                    await markLessonComplete(lesson.id);
                  }}
                >
                  Simulate Pass Quiz
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      case 'article':
      default:
        return (
          <div className="prose max-w-none">
            <h2 className="text-2xl font-bold mb-4">{lesson.title}</h2>
            <div dangerouslySetInnerHTML={{ __html: lesson.content }} />
          </div>
        );
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <div className="hidden lg:flex flex-col w-80 border-r bg-muted/10 h-screen sticky top-0 overflow-y-auto">
          <div className="p-4 border-b">
            <Button variant="ghost" size="sm" className="mb-2" onClick={() => navigate('/dashboard')}>
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
            {isPreviewMode && (
              <div className="mb-3 rounded-md border border-dashed bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Preview mode: progress is not saved.
              </div>
            )}
            <h2 className="font-semibold line-clamp-2">{course.title}</h2>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <Progress value={progress} className="flex-1 h-2" />
              <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
            </div>
          </div>

          <Accordion
            type="single"
            collapsible
            defaultValue={course.sections?.[0]?.id ? `section-${course.sections[0].id}` : undefined}
            className="w-full"
          >
            {course.sections?.map((section, idx) => (
              <AccordionItem key={section.id} value={`section-${section.id}`} className="border-b">
                <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 hover:no-underline font-medium text-sm">
                  <span className="text-left">Section {idx + 1}: {section.title}</span>
                </AccordionTrigger>
                <AccordionContent className="p-0">
                  {section.lessons?.map((lesson) => {
                    const isActive = currentLessonId === lesson.id;
                    const isCompleted = completedLessonIds.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => handleLessonSelect(lesson.id)}
                        className={`w-full text-left px-4 py-3 text-sm flex items-start gap-3 transition-colors ${isActive ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted/50'}`}
                      >
                        <div className="mt-0.5">
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : getEffectiveType(lesson) === 'resource' ? (
                            <PlayCircle className="h-4 w-4 text-muted-foreground" />
                          ) : getEffectiveType(lesson) === 'quiz' ? (
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                        <span className="line-clamp-2">{lesson.title}</span>
                      </button>
                    );
                  })}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full">
            {currentLesson ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between lg:hidden mb-4">
                  <h1 className="text-xl font-bold truncate">{currentLesson.title}</h1>
                  <Badge variant="outline">{getEffectiveType(currentLesson)}</Badge>
                </div>

                <div className="hidden lg:flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold">{currentLesson.title}</h1>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{getEffectiveType(currentLesson)}</Badge>
                    <span className="text-sm text-muted-foreground">{currentLesson.duration} min</span>
                  </div>
                </div>

                <Card className="border-none shadow-none bg-background">
                  <CardContent className="p-0">{renderContent(currentLesson)}</CardContent>
                </Card>

                <div className="flex items-center justify-between border-t pt-8 mt-8">
                  <Button variant="outline" onClick={handlePreviousLesson} disabled={isFirstLesson}>
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>

                  {isLastLesson ? (
                    <Button onClick={handleCompleteCourse} disabled={isCompletingCourse}>
                      {isCompletingCourse ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                      {isCompletingCourse ? 'Generating Certificate...' : 'Complete Course'}
                    </Button>
                  ) : (
                    <Button onClick={handleNextLesson}>
                      Next Lesson
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">Select a lesson to start learning.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default CourseLearning;
