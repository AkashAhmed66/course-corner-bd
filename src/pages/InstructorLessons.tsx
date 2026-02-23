import { useState, useEffect } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { Edit, Trash2, BookOpen } from 'lucide-react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { instructorLessonService, instructorSectionService } from '@/services/instructorService';
import { courseService } from '@/services/courseService';
import { Lesson, Section } from '@/types/course';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

export default function InstructorLessons() {
    const { isAuthenticated } = useAuth();
    const { toast } = useToast();
    const [searchParams] = useSearchParams();
    const urlSectionId = searchParams.get('sectionId');

    const [courses, setCourses] = useState<{ id: number; title: string }[]>([]);
    const [sections, setSections] = useState<Section[]>([]);
    const [lessons, setLessons] = useState<Lesson[]>([]);

    const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
    const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);

    const [isCoursesLoading, setIsCoursesLoading] = useState(true);
    const [isSectionsLoading, setIsSectionsLoading] = useState(false);
    const [isLessonsLoading, setIsLessonsLoading] = useState(false);

    // Dialog state
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
    const [formTitle, setFormTitle] = useState('');
    const [formType, setFormType] = useState<'video' | 'article' | 'quiz'>('video');
    const [formContent, setFormContent] = useState('');
    const [formVideoUrl, setFormVideoUrl] = useState('');
    const [formDuration, setFormDuration] = useState('');
    const [formOrder, setFormOrder] = useState('');
    const [formIsPreview, setFormIsPreview] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Delete dialog state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null);

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    // Add this new useEffect below the one that loads courses
    useEffect(() => {
        if (urlSectionId) {
            const sid = parseInt(urlSectionId);
            setSelectedSectionId(sid);
            // We fetch lessons using the sid (Section ID)
            fetchLessons(sid);
        }
    }, [urlSectionId]);

    const handleCourseChange = async (value: string) => {
        const id = parseInt(value);
        setSelectedCourseId(id);
        setSelectedSectionId(null);
        setLessons([]);
        setSections([]);
        setIsSectionsLoading(true);
        try {
            const data = await instructorSectionService.getAll(id);
            const list = Array.isArray(data) ? data : (data as any).data ?? [];
            setSections(list);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'User does not have the right roles.',
                variant: 'destructive',
            });
        } finally {
            setIsSectionsLoading(false);
        }
    };

    const handleSectionChange = async (value: string) => {
        const id = parseInt(value);
        setSelectedSectionId(id);
        fetchLessons(id);
    };

    const fetchLessons = async (sectionId: number) => {
        setIsLessonsLoading(true);
        setLessons([]);
        try {
            const data = await instructorLessonService.getAll(sectionId);
            const list = Array.isArray(data) ? data : (data as any).data ?? [];
            setLessons(list);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'User does not have the right roles.',
                variant: 'destructive',
            });
        } finally {
            setIsLessonsLoading(false);
        }
    };

    const resetForm = () => {
        setFormTitle('');
        setFormType('video');
        setFormContent('');
        setFormVideoUrl('');
        setFormDuration('');
        setFormOrder('');
        setFormIsPreview(false);
    };

    const handleAdd = () => {
        setEditingLesson(null);
        resetForm();
        setDialogOpen(true);
    };

    const handleEdit = (lesson: Lesson) => {
        setEditingLesson(lesson);
        setFormTitle(lesson.title);
        setFormType(lesson.type);
        setFormContent(lesson.content ?? '');
        setFormVideoUrl(lesson.video_url ?? '');
        setFormDuration(String(lesson.duration ?? ''));
        setFormOrder(String(lesson.order));
        setFormIsPreview(lesson.is_preview);
        setDialogOpen(true);
    };

    const handleDeleteClick = (lesson: Lesson) => {
        setLessonToDelete(lesson);
        setDeleteDialogOpen(true);
    };

    const handleSubmit = async () => {
        if (!selectedSectionId) return;
        if (!formTitle.trim()) {
            toast({ title: 'Validation', description: 'Title is required', variant: 'destructive' });
            return;
        }
        if (!formDuration.trim()) {
            toast({ title: 'Validation', description: 'Duration is required', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        try {
            const payload = {
                title: formTitle.trim(),
                type: formType,
                duration: parseInt(formDuration) || 0,
                content: formContent || undefined,
                video_url: formVideoUrl || undefined,
                order: formOrder ? parseInt(formOrder) : undefined,
                is_preview: formIsPreview,
            };
            if (editingLesson) {
                await instructorLessonService.update(selectedSectionId, editingLesson.id, payload);
                toast({ title: 'Success', description: 'Lesson updated successfully' });
            } else {
                await instructorLessonService.create(selectedSectionId, payload);
                toast({ title: 'Success', description: 'Lesson created successfully' });
            }
            setDialogOpen(false);
            fetchLessons(selectedSectionId);
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to save lesson', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!lessonToDelete || !selectedSectionId) return;
        setIsSubmitting(true);
        try {
            await instructorLessonService.delete(selectedSectionId, lessonToDelete.id);
            toast({ title: 'Success', description: 'Lesson deleted successfully' });
            setDeleteDialogOpen(false);
            setLessonToDelete(null);
            fetchLessons(selectedSectionId);
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to delete lesson', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const typeColors: Record<string, string> = {
        video: 'bg-blue-100 text-blue-800',
        article: 'bg-green-100 text-green-800',
        quiz: 'bg-purple-100 text-purple-800',
    };

    return (
        <SidebarProvider>
            <div className="min-h-screen flex w-full">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                    <Header />
                    <main className="flex-1 p-6">
                        <div className="max-w-7xl mx-auto space-y-6">
                            {/* Page Header */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <BookOpen className="h-8 w-8 text-primary" />
                                    <div>
                                        <h1 className="text-3xl font-bold">Lessons Management</h1>
                                        <p className="text-muted-foreground">Manage course lessons as an instructor</p>
                                    </div>
                                </div>
                                {/* Create button at top if section is selected */}
                                {(selectedSectionId || urlSectionId) && (
                                    <Button onClick={handleAdd}>+ Add New Lesson</Button>
                                )}
                            </div>

                            {/* Selectors */}
                            {!urlSectionId && (
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="flex items-end gap-4 flex-wrap">
                                            <div className="flex-1 min-w-[200px]">
                                                <Label className="mb-2 block">Select Course</Label>
                                                <Select onValueChange={handleCourseChange} disabled={isCoursesLoading}>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={isCoursesLoading ? 'Loading...' : 'Choose a course'} />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {courses.map((course) => (
                                                            <SelectItem key={course.id} value={String(course.id)}>
                                                                {course.title}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="flex-1 min-w-[200px]">
                                                <Label className="mb-2 block">Select Section</Label>
                                                <Select
                                                    onValueChange={handleSectionChange}
                                                    disabled={!selectedCourseId || isSectionsLoading}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue
                                                            placeholder={
                                                                !selectedCourseId
                                                                    ? 'Select a course first'
                                                                    : isSectionsLoading
                                                                        ? 'Loading sections...'
                                                                        : sections.length === 0
                                                                            ? 'No sections available'
                                                                            : 'Choose a section'
                                                            }
                                                        />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {sections.map((section) => (
                                                            <SelectItem key={section.id} value={String(section.id)}>
                                                                {section.title}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            {selectedSectionId && (
                                                <Button onClick={handleAdd}>+ Add Lesson</Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Lessons Table */}
                            <Card>
                                <CardContent className="pt-6">
                                    {(!selectedCourseId && !urlSectionId) ? (
                                        <p className="text-center text-muted-foreground py-8">
                                            Please select a course to get started.
                                        </p>
                                    ) : (!selectedSectionId && !urlSectionId) ? (
                                        <p className="text-center text-muted-foreground py-8">
                                            Please select a section to view its lessons.
                                        </p>
                                    ) : isLessonsLoading ? (
                                        <p className="text-center text-muted-foreground py-8">Loading lessons...</p>
                                    ) : lessons.length === 0 ? (
                                        <p className="text-center text-muted-foreground py-8">No data available</p>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Title</TableHead>
                                                    <TableHead>Type</TableHead>
                                                    <TableHead>Order</TableHead>
                                                    <TableHead>Preview</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {lessons.map((lesson) => (
                                                    <TableRow key={lesson.id}>
                                                        <TableCell>{lesson.id}</TableCell>
                                                        <TableCell className="font-medium">{lesson.title}</TableCell>
                                                        <TableCell>
                                                            <span
                                                                className={`px-2 py-1 rounded text-xs font-medium ${typeColors[lesson.type] ?? ''}`}
                                                            >
                                                                {lesson.type}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>{lesson.order}</TableCell>
                                                        <TableCell>
                                                            <Badge variant={lesson.is_preview ? 'default' : 'secondary'}>
                                                                {lesson.is_preview ? 'Yes' : 'No'}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="text-right space-x-2">
                                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(lesson)}>
                                                                <Edit className="h-4 w-4 mr-1" /> Edit
                                                            </Button>
                                                            <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(lesson)}>
                                                                <Trash2 className="h-4 w-4 mr-1" /> Delete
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

            {/* Create / Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editingLesson ? 'Edit Lesson' : 'Add New Lesson'}</DialogTitle>
                        <DialogDescription>
                            {editingLesson ? 'Update the lesson details.' : 'Create a new lesson for this section.'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div>
                            <Label htmlFor="lesson-title">Title *</Label>
                            <Input
                                id="lesson-title"
                                placeholder="Enter lesson title"
                                value={formTitle}
                                onChange={(e) => setFormTitle(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="lesson-type">Type</Label>
                            <Select value={formType} onValueChange={(v) => setFormType(v as any)}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="video">Video</SelectItem>
                                    <SelectItem value="article">Article</SelectItem>
                                    <SelectItem value="quiz">Quiz</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {formType === 'video' && (
                            <div>
                                <Label htmlFor="lesson-video">Video URL</Label>
                                <Input
                                    id="lesson-video"
                                    placeholder="https://..."
                                    value={formVideoUrl}
                                    onChange={(e) => setFormVideoUrl(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                        )}
                        <div>
                            <Label htmlFor="lesson-content">Content</Label>
                            <Textarea
                                id="lesson-content"
                                placeholder="Lesson content or description..."
                                value={formContent}
                                onChange={(e) => setFormContent(e.target.value)}
                                className="mt-1"
                                rows={3}
                            />
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <Label htmlFor="lesson-order">Order</Label>
                                <Input
                                    id="lesson-order"
                                    type="number"
                                    placeholder="e.g. 1"
                                    value={formOrder}
                                    onChange={(e) => setFormOrder(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            <div className="flex-1">
                                <Label htmlFor="lesson-duration">Duration (mins) *</Label>
                                <Input
                                    id="lesson-duration"
                                    type="number"
                                    placeholder="e.g. 10"
                                    value={formDuration}
                                    onChange={(e) => setFormDuration(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            <div className="flex-1">
                                <Label>Is Preview?</Label>
                                <Select
                                    value={formIsPreview ? 'yes' : 'no'}
                                    onValueChange={(v) => setFormIsPreview(v === 'yes')}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="yes">Yes</SelectItem>
                                        <SelectItem value="no">No</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : editingLesson ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirm Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the lesson "{lessonToDelete?.title}". This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isSubmitting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteConfirm}
                            disabled={isSubmitting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isSubmitting ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </SidebarProvider>
    );
}
