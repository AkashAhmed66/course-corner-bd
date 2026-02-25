import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { SidebarProvider } from '@/components/ui/sidebar';
import { CoursePreviewContent } from '@/components/CoursePreviewContent';
import { courseService } from '@/services/courseService';
import { CourseDetail } from '@/types/course';
import { useAuth } from '@/contexts/AuthContext';

const CoursePreview = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const { hasRole, user } = useAuth();
    const [course, setCourse] = useState<CourseDetail | null>(null);
    const [loading, setLoading] = useState(true);

    // More robust admin check
    const isAdmin = hasRole('admin') ||
        hasRole('Admin') ||
        hasRole('Administrator') ||
        hasRole('Super Admin') ||
        user?.roles?.some((r: any) => r.name.toLowerCase().includes('admin'));

    useEffect(() => {
        const fetchCourse = async () => {
            if (!courseId) return;
            try {
                const data = await courseService.getCourseById(courseId);
                setCourse(data);
            } catch (err) {
                console.error("Failed to load preview", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [courseId]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <SidebarProvider>
            <div className="flex min-h-screen flex-col w-full">
                <Header />
                <main className="flex-1 bg-background">
                    <div className="container py-6">
                        <Button
                            variant="ghost"
                            onClick={() => navigate(isAdmin ? '/admin/courses' : '/instructor/courses')}
                            className="mb-6 hover:bg-accent font-medium text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {isAdmin ? 'Back to Pending Courses' : 'Back to My Courses'}
                        </Button>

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
        </SidebarProvider>
    );
};

export default CoursePreview;