import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit, Trash2, Library, LayoutList, Send, Eye } from 'lucide-react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { instructorCourseService } from '@/services/instructorService';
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
export default function InstructorCourses() {
    const { isAuthenticated } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();

    // Data states
    const [courses, setCourses] = useState<Course[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);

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
    // 2. Add the Submit function
    const handleSubmitForApproval = async (courseId: number) => {
        try {
            await instructorCourseService.submitForApproval(courseId);
            toast({ title: 'Success', description: 'Course submitted for approval!' });
            fetchCourses();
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
            fetchCourses();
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
        setThumbnailPreview(course.thumbnail || null);
        setIsDialogOpen(true);
    };

    const fetchCourses = async () => {
        setIsLoading(true);
        try {
            const response = await instructorCourseService.getMyCourses();
            setCourses(response.data || response);
        } catch (error: any) {
            toast({ title: 'Error', description: 'Failed to load your courses', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                // Load categories for the dropdown
                const cats = await courseService.getCategories();
                setCategories(cats);
                await fetchCourses();
            } catch (error) { }
        };
        if (isAuthenticated) loadInitialData();
    }, [isAuthenticated]);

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
            fetchCourses(); // Refresh the list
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
                                        <p className="text-muted-foreground">Manage and track your courses</p>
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
                                    {isLoading ? (
                                        <p className="text-center py-8">Loading courses...</p>
                                    ) : courses.length === 0 ? (
                                        <div className="text-center py-12">
                                            <p className="text-muted-foreground">You haven't created any courses yet.</p>
                                        </div>
                                    ) : (
                                        <Table>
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
                                                    <TableRow key={course.id}>
                                                        <TableCell className="font-medium">{course.title}</TableCell>
                                                        <TableCell>{course.category?.name}</TableCell>
                                                        <TableCell>
                                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${course.status === 'published' ? 'bg-green-100 text-green-700' :
                                                                    course.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                                        course.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                                                            'bg-gray-100 text-gray-700'
                                                                }`}>
                                                                {course.status}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>{course.total_students || 0}</TableCell>
                                                        <TableCell className="text-right space-x-2">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                                                                onClick={() => navigate(`/learn/${course.id}`)}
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
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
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
        </SidebarProvider>
    );
}