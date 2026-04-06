import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, PlayCircle } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { CoursePreviewContent } from '@/components/CoursePreviewContent';
import { courseService } from '@/services/courseService';
import { CourseDetail } from '@/types/course';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

const CoursePreview = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const { hasRole, user } = useAuth();

    const { data: course, isPending: loading } = useQuery<CourseDetail>({
        queryKey: ['courses', 'detail', courseId],
        enabled: !!courseId,
        queryFn: () => courseService.getCourseById(courseId as string),
    });

    // More robust admin check
    const isAdmin = hasRole('admin') ||
        hasRole('Admin') ||
        hasRole('Administrator') ||
        hasRole('Super Admin') ||
        user?.roles?.some((r: any) => r.name.toLowerCase().includes('admin'));

    const isSuperAdmin = hasRole('superadmin') ||
        hasRole('Super Admin') ||
        user?.roles?.some((r: any) => r.name.toLowerCase().includes('superadmin'));

    if (loading) {
        return (
            <SidebarProvider>
                <div className="min-h-screen flex w-full">
                    <AppSidebar />
                    <div className="flex-1 flex flex-col">
                        <Header />
                        <main className="flex-1 bg-background">
                            <div className="container py-6 space-y-6">
                                <div className="flex gap-3">
                                    <Skeleton className="h-10 w-44" />
                                    <Skeleton className="h-10 w-44" />
                                </div>
                                <div className="mx-auto max-w-5xl space-y-6">
                                    <Skeleton className="h-[300px] w-full rounded-xl" />
                                    <Skeleton className="h-8 w-2/3" />
                                    <Skeleton className="h-4 w-1/3" />
                                    <div className="space-y-3">
                                        {Array.from({ length: 4 }).map((_, index) => (
                                            <Skeleton key={index} className="h-14 w-full" />
                                        ))}
                                    </div>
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
                    <main className="flex-1 bg-background">
                    <div className="container py-6">
                        <div className="mb-6 flex flex-wrap items-center gap-3">
                            <Button
                                variant="ghost"
                                onClick={() => navigate(isAdmin ? '/admin/courses' : '/instructor/courses')}
                                className="hover:bg-accent font-medium text-muted-foreground hover:text-foreground"
                            >
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                {isAdmin ? 'Back to Pending Courses' : 'Back to My Courses'}
                            </Button>

                            {isAdmin && (
                                <Button
                                    onClick={() => navigate(`/learn/${courseId}?preview=1`)}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                    <PlayCircle className="mr-2 h-4 w-4" />
                                    {isSuperAdmin ? 'Preview as Enrolled' : 'Open Enrolled View'}
                                </Button>
                            )}
                        </div>

                        {course ? (
                            <div className="max-w-5xl mx-auto">
                                <CoursePreviewContent course={course} />
                            </div>
                        ) : (
                            <div className="text-center py-20">Course not found.</div>
                        )}
                    </div>
                    </main>
                    <Footer />
                </div>
            </div>
        </SidebarProvider>
    );
};

export default CoursePreview;