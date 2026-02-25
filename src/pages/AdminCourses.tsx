import { useEffect, useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle, Layout, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { adminCourseService } from '@/services/adminCourseService';
import { Course } from '@/types/course';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';

const statusColor: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    published: 'bg-green-100 text-green-800 border-green-200',
    rejected: 'bg-red-100 text-red-800 border-red-200',
    draft: 'bg-gray-100 text-gray-800 border-gray-200',
};

const AdminCourses = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const fetchPendingCourses = async () => {
        setLoading(true);
        try {
            const response = await adminCourseService.getPendingCourses();
            // Handle both { data: [...] } and directly [...]
            const list = Array.isArray(response) ? response : (response as any).data ?? [];
            setCourses(list);
        } catch (err: any) {
            toast.error(err?.message || 'Failed to load pending courses.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingCourses();
    }, []);

    const handleAction = async (id: number, action: 'approve' | 'reject') => {
        setUpdatingId(id);
        try {
            if (action === 'approve') {
                await adminCourseService.approveCourse(id);
                toast.success('Course approved successfully.');
            } else {
                await adminCourseService.rejectCourse(id);
                toast.success('Course rejected.');
            }
            // Remove the course from the list after action
            setCourses(prev => prev.filter(c => c.id !== id));
        } catch (err: any) {
            toast.error(err?.message || `Failed to ${action} course.`);
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <SidebarProvider>
            <div className="flex min-h-screen w-full">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                    <Header />
                    <main className="p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <Layout className="h-8 w-8 text-primary" />
                            <div>
                                <h1 className="text-2xl font-bold text-[#426384]">Course Management</h1>
                                <p className="text-muted-foreground text-sm">Review, approve, and manage all courses.</p>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
                        ) : courses.length === 0 ? (
                            <div className="text-center py-20 text-muted-foreground bg-white rounded-2xl border border-dashed">No courses to review.</div>
                        ) : (
                            <div className="overflow-x-auto rounded-xl border shadow-sm bg-white">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 border-b">
                                        <tr>
                                            <th className="text-left px-5 py-3 text-gray-600 font-semibold">Course Title</th>
                                            <th className="text-left px-5 py-3 text-gray-600 font-semibold">Instructor</th>
                                            <th className="text-left px-5 py-3 text-gray-600 font-semibold">Status</th>
                                            <th className="text-left px-5 py-3 text-gray-600 font-semibold">Price</th>
                                            <th className="text-left px-5 py-3 text-gray-600 font-semibold">Level</th>
                                            <th className="text-right px-5 py-3 text-gray-600 font-semibold">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {courses.map((course) => (
                                            <tr key={course.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-5 py-4 font-medium">{course.title}</td>
                                                <td className="px-5 py-4 text-gray-600">{course.instructor?.name}</td>
                                                <td className="px-5 py-4">
                                                    <Badge className={`capitalize font-medium shadow-none border ${statusColor[course.status] || 'bg-gray-100'}`}>
                                                        {course.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-4 font-medium">${course.price}</td>
                                                <td className="px-5 py-4"><span className="capitalize px-2 py-1 bg-gray-100 rounded text-xs font-medium">{course.level}</span></td>
                                                <td className="px-5 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            size="sm" variant="outline"
                                                            className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100 h-8 font-semibold"
                                                            onClick={() => navigate(`/course/${course.id}/preview`)}
                                                        >
                                                            <Eye className="mr-1 h-4 w-4" /> View
                                                        </Button>
                                                        <Button
                                                            size="sm" variant="outline" className="border-green-500 text-green-600 hover:bg-green-50 h-8 font-semibold"
                                                            disabled={updatingId === course.id}
                                                            onClick={() => handleAction(course.id, 'approve')}
                                                        >
                                                            {updatingId === course.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="mr-1 h-4 w-4" />} Approve
                                                        </Button>
                                                        <Button
                                                            size="sm" variant="outline" className="border-red-400 text-red-500 hover:bg-red-50 h-8 font-semibold"
                                                            disabled={updatingId === course.id}
                                                            onClick={() => handleAction(course.id, 'reject')}
                                                        >
                                                            <XCircle className="mr-1 h-4 w-4" /> Reject
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
};

export default AdminCourses;