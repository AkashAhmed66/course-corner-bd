import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit, Trash2, Library, LayoutList, Send, Eye, BarChart3, UserPlus, ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { instructorCourseService } from '@/services/instructorService';
import { userService } from '@/services/managementService';
import { courseService } from '@/services/courseService'; // To fetch categories
import { Course, Category, CourseDetail } from '@/types/course';
import { CoursePreviewContent } from '@/components/CoursePreviewContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PaginationInfo } from '@/types/dataTable';
import { TableSkeleton } from '@/components/loading/PageSkeletons';
import { resolveAssetUrl } from '@/lib/asset';
export default function InstructorCourses() {
    const { isAuthenticated, hasPermission } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const canViewAnalytics = hasPermission('view course analytics');
    const canEnrollUsers = hasPermission('admin enroll users');

    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    // Data states
    const { data: coursesResponse, isPending: isCoursesLoading } = useQuery({
        queryKey: ['instructor', 'courses', currentPage, perPage],
        enabled: isAuthenticated,
        queryFn: () => instructorCourseService.getMyCourses(currentPage, perPage),
    });

    const courses: Course[] = coursesResponse?.data || [];
    const pagination: PaginationInfo | null = coursesResponse?.pagination || null;

    const { data: categories = [] } = useQuery<Category[]>({
        queryKey: ['courses', 'categories'],
        enabled: isAuthenticated,
        queryFn: () => courseService.getCategories(),
    });

    // Form states
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        category_id: '',
        description: '',
        what_you_will_learn: '',
        requirements: '',
        price: '0',
        level: 'beginner'
    });
    const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
    const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
    // 1. Add these states
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [enrollDialogOpen, setEnrollDialogOpen] = useState(false);
    const [selectedCourseForEnroll, setSelectedCourseForEnroll] = useState<Course | null>(null);
    const [usersForEnroll, setUsersForEnroll] = useState<Array<{ id: number; name: string; email: string }>>([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [enrollLoading, setEnrollLoading] = useState(false);
    // 2. Add the Submit function
    const handleSubmitForApproval = async (courseId: number) => {
        try {
            await instructorCourseService.submitForApproval(courseId);
            toast({ title: 'Success', description: 'Course submitted for approval!' });
            await queryClient.invalidateQueries({ queryKey: ['instructor', 'courses'] });
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to submit course', variant: 'destructive' });
        }
    };

    // 3. Add the Delete function
    const handleDeleteCourse = async () => {
        if (!courseToDelete) return;
        try {
            await instructorCourseService.delete(courseToDelete.id);
            toast({ title: 'Success', description: 'Course deleted successfully' });
            setDeleteDialogOpen(false);
            await queryClient.invalidateQueries({ queryKey: ['instructor', 'courses'] });
        } catch (error: any) {
            toast({ title: 'Error', description: 'Failed to delete course', variant: 'destructive' });
        }
    };

    const handleOpenEdit = (course: Course) => {
        setEditingCourse(course);
        setFormData({
            title: course.title,
            category_id: String(course.category_id),
            description: course.description || '',
            what_you_will_learn: course.what_you_will_learn || '',
            requirements: course.requirements || '',
            price: String(course.price || 0),
            level: (course.level as any) || 'beginner'
        });
        setThumbnailFile(null);
        setThumbnailPreview(resolveAssetUrl(course.thumbnail) || null);
        setIsDialogOpen(true);
    };

    const handleOpenDetails = (course: Course) => {
        navigate(`/instructor/courses/${course.id}/details`);
    };

    const handleOpenEnrollDialog = (course: Course) => {
        navigate(`/instructor/courses/${course.id}/details?enroll=1`);
    };

    const handleViewCourse = (course: Course) => {
        navigate(`/course/${course.id}/preview`);
    };

    const handleAdminEnroll = async () => {
        if (!selectedCourseForEnroll || !selectedUserId) {
            toast({ title: 'Validation', description: 'Please select a user to enroll', variant: 'destructive' });
            return;
        }

        setEnrollLoading(true);
        try {
            await instructorCourseService.adminEnrollUser({
                user_id: Number(selectedUserId),
                course_id: selectedCourseForEnroll.id,
            });

            toast({ title: 'Success', description: 'User enrolled successfully.' });
            setEnrollDialogOpen(false);
            await queryClient.invalidateQueries({ queryKey: ['instructor', 'courses'] });

        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to enroll user', variant: 'destructive' });
        } finally {
            setEnrollLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!formData.title || !formData.category_id) {
            toast({ title: 'Validation', description: 'Please fill in required fields', variant: 'destructive' });
            return;
        }

        setIsSubmitting(true);
        try {
            if (editingCourse) {
                // EDIT MODE
                await instructorCourseService.update(editingCourse.id, {
                    ...formData,
                    thumbnail: thumbnailFile,
                });
                toast({ title: 'Success', description: 'Course updated successfully!' });
            } else {
                // CREATE MODE
                if (!thumbnailFile) {
                    toast({ title: 'Validation', description: 'Thumbnail image is required', variant: 'destructive' });
                    setIsSubmitting(false);
                    return;
                }

                await instructorCourseService.create({
                    ...formData,
                    thumbnail: thumbnailFile,
                });
                toast({ title: 'Success', description: 'Course created successfully!' });
            }
            setIsDialogOpen(false);
            setEditingCourse(null);
            setFormData({ title: '', category_id: '', description: '', what_you_will_learn: '', requirements: '', price: '0', level: 'beginner' });
            setThumbnailFile(null);
            setThumbnailPreview(null);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['instructor', 'courses'] }),
                queryClient.invalidateQueries({ queryKey: ['courses', 'public'] }),
                editingCourse ? queryClient.invalidateQueries({ queryKey: ['courses', 'detail', editingCourse.id] }) : Promise.resolve(),
            ]);
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to save course', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SidebarProvider>
            <div className="min-h-screen flex w-full">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                    <Header />
                    <main className="p-6">
                        <div className="max-w-7xl mx-auto space-y-6">
                            {/* Page Header */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <Library className="h-8 w-8 text-primary" />
                                    <div>
                                        <h1 className="text-3xl font-bold">My Courses</h1>
                                        <p className="text-muted-foreground">Manage and track {canViewAnalytics ? 'all application courses' : 'your courses'}</p>
                                    </div>
                                </div>

                                {/* CREATE COURSE DIALOG */}
                                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button onClick={() => {
                                            setEditingCourse(null);
                                            setFormData({ title: '', category_id: '', description: '', what_you_will_learn: '', requirements: '', price: '0', level: 'beginner' });
                                            setThumbnailFile(null);
                                            setThumbnailPreview(null);
                                            setIsDialogOpen(true);
                                        }}>
                                            + Create New Course
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[500px]">
                                        <DialogHeader>
                                            <DialogTitle>{editingCourse ? 'Edit Course' : 'Create New Course'}</DialogTitle>
                                            <DialogDescription>
                                                {editingCourse ? 'Update your course details below.' : 'Enter the basic details of your new course.'}
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="title">Course Title *</Label>
                                                <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Master React in 30 Days" />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="category">Category *</Label>
                                                <Select value={formData.category_id} onValueChange={(v) => setFormData({ ...formData, category_id: v })}>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select a category" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {categories.map((cat) => (
                                                            <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="description">Description</Label>
                                                <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="What is this course about?" />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="thumbnail">Thumbnail Image {editingCourse ? '' : '*'}</Label>
                                                <Input
                                                    id="thumbnail"
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0] || null;
                                                        setThumbnailFile(file);
                                                        if (file) {
                                                            setThumbnailPreview(URL.createObjectURL(file));
                                                        }
                                                    }}
                                                />
                                                {thumbnailPreview && (
                                                    <img
                                                        src={thumbnailPreview}
                                                        alt="Thumbnail preview"
                                                        className="h-24 w-40 rounded-md border object-cover"
                                                    />
                                                )}
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="learn">What You Will Learn</Label>
                                                <Textarea id="learn" value={formData.what_you_will_learn} onChange={(e) => setFormData({ ...formData, what_you_will_learn: e.target.value })} placeholder="React hooks, Redux, etc." />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="requirements">Requirements</Label>
                                                <Textarea id="requirements" value={formData.requirements} onChange={(e) => setFormData({ ...formData, requirements: e.target.value })} placeholder="Basic JavaScript knowledge" />
                                            </div>
                                            <div className="flex gap-4">
                                                <div className="grid gap-2 flex-1">
                                                    <Label htmlFor="price">Price ($)</Label>
                                                    <Input id="price" type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                                                </div>
                                                <div className="grid gap-2 flex-1">
                                                    <Label htmlFor="level">Level</Label>
                                                    <Select value={formData.level} onValueChange={(v) => setFormData({ ...formData, level: v as any })}>
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="beginner">Beginner</SelectItem>
                                                            <SelectItem value="intermediate">Intermediate</SelectItem>
                                                            <SelectItem value="advanced">Advanced</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                                            <Button onClick={handleSubmit} disabled={isSubmitting}>
                                                {isSubmitting ? 'Saving...' : editingCourse ? 'Update Course' : 'Create Course'}
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>

                            {/* Courses Table (Same as before) */}
                            <Card>
                                <CardContent className="pt-6">
                                    {isCoursesLoading ? (
                                        <TableSkeleton rows={6} columns={5} />
                                    ) : courses.length === 0 ? (
                                        <div className="text-center py-12">
                                            <p className="text-muted-foreground">You haven't created any courses yet.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                        <div className="overflow-x-auto">
                                            <Table className="min-w-[1180px]">
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Course Title</TableHead>
                                                    <TableHead>Category</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Students</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {courses.map((course) => (
                                                    <TableRow key={course.id} className="align-top">
                                                        <TableCell className="max-w-[280px] whitespace-normal break-words py-4 font-medium">{course.title}</TableCell>
                                                        <TableCell className="py-4">{course.category?.name}</TableCell>
                                                        <TableCell>
                                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${course.status === 'published' ? 'bg-green-100 text-green-700' :
                                                                    course.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                                        course.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                                                            'bg-gray-100 text-gray-700'
                                                                }`}>
                                                                {course.status}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="py-4">{course.total_students || 0}</TableCell>
                                                        <TableCell className="py-4">
                                                            <div className="flex flex-wrap justify-end gap-2">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                                                                onClick={() => handleViewCourse(course)}
                                                            >
                                                                <Eye className="h-4 w-4 mr-1" /> View
                                                            </Button>

                                                            {/* Submit Button (Always show) */}
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="bg-green-50 text-green-600 border-green-200 hover:bg-green-100"
                                                                disabled={course.status === 'pending' || course.status === 'published'}
                                                                onClick={() => handleSubmitForApproval(course.id)}
                                                            >
                                                                <Send className="h-4 w-4 mr-1" /> {course.status === 'pending' ? 'Submitted' : 'Submit'}
                                                            </Button>

                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
                                                                onClick={() => navigate(`/instructor/sections?courseId=${course.id}`)}
                                                            >
                                                                <LayoutList className="h-4 w-4 mr-1" /> Manage Sections
                                                            </Button>

                                                            {canViewAnalytics && (
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
                                                                    onClick={() => handleOpenDetails(course)}
                                                                >
                                                                    <BarChart3 className="h-4 w-4 mr-1" /> Details
                                                                </Button>
                                                            )}

                                                            {canEnrollUsers && (
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                                                    onClick={() => handleOpenEnrollDialog(course)}
                                                                >
                                                                    <UserPlus className="h-4 w-4 mr-1" /> Enroll
                                                                </Button>
                                                            )}

                                                            <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(course)}>
                                                                <Edit className="h-4 w-4" />
                                                            </Button>

                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="text-destructive"
                                                                onClick={() => {
                                                                    setCourseToDelete(course);
                                                                    setDeleteDialogOpen(true);
                                                                }}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                        </div>

                                        {pagination && (
                                            <div className="flex items-center justify-between gap-4 px-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm text-muted-foreground">
                                                        Showing {pagination.from || 0} to {pagination.to || 0} of {pagination.total} results
                                                    </p>
                                                    <select
                                                        value={perPage}
                                                        onChange={(event) => {
                                                            setPerPage(Number(event.target.value));
                                                            setCurrentPage(1);
                                                        }}
                                                        className="h-8 rounded-md border border-input bg-background px-3 py-1 text-sm"
                                                    >
                                                        <option value={5}>5 per page</option>
                                                        <option value={10}>10 per page</option>
                                                        <option value={20}>20 per page</option>
                                                        <option value={50}>50 per page</option>
                                                    </select>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setCurrentPage(1)}
                                                        disabled={pagination.current_page === 1}
                                                    >
                                                        <ChevronsLeft className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setCurrentPage(pagination.current_page - 1)}
                                                        disabled={pagination.current_page === 1}
                                                    >
                                                        <ChevronLeft className="h-4 w-4" />
                                                    </Button>
                                                    <span className="text-sm">
                                                        Page {pagination.current_page} of {pagination.last_page}
                                                    </span>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setCurrentPage(pagination.current_page + 1)}
                                                        disabled={pagination.current_page === pagination.last_page}
                                                    >
                                                        <ChevronRight className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setCurrentPage(pagination.last_page)}
                                                        disabled={pagination.current_page === pagination.last_page}
                                                    >
                                                        <ChevronsRight className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </main>
                </div>
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the course "{courseToDelete?.title}". This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteCourse} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={enrollDialogOpen} onOpenChange={setEnrollDialogOpen}>
                <DialogContent className="sm:max-w-[520px]">
                    <DialogHeader>
                        <DialogTitle>Enroll User to Course</DialogTitle>
                        <DialogDescription>
                            {selectedCourseForEnroll ? `Add a user to "${selectedCourseForEnroll.title}".` : 'Select a user to enroll.'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label>Select User</Label>
                            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a user" />
                                </SelectTrigger>
                                <SelectContent>
                                    {usersForEnroll.map((user) => (
                                        <SelectItem key={user.id} value={String(user.id)}>
                                            {user.name} ({user.email})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEnrollDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleAdminEnroll} disabled={enrollLoading || !selectedUserId}>
                            {enrollLoading ? 'Enrolling...' : 'Enroll User'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </SidebarProvider>
    );
}