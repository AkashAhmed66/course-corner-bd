import { useState, useEffect } from 'react';
import { Navigate, useSearchParams, useNavigate } from 'react-router-dom';
import { Edit, Trash2, LayoutList } from 'lucide-react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { instructorSectionService } from '@/services/instructorService';
import { courseService } from '@/services/courseService';
import { Section } from '@/types/course';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Card, CardContent } from '@/components/ui/card';

export default function InstructorSections() {
    const { isAuthenticated } = useAuth();
    const { toast } = useToast();
    const [searchParams] = useSearchParams();
    const urlCourseId = searchParams.get('courseId');
    const navigate = useNavigate();

    const [courses, setCourses] = useState<{ id: number; title: string }[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
    const [sections, setSections] = useState<Section[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCoursesLoading, setIsCoursesLoading] = useState(true);

    // Dialog state
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingSection, setEditingSection] = useState<Section | null>(null);
    const [formTitle, setFormTitle] = useState('');
    const [formOrder, setFormOrder] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Delete dialog state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [sectionToDelete, setSectionToDelete] = useState<Section | null>(null);

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    // Load courses for the selector (public API — available to all)
    useEffect(() => {
        const fetchCourses = async () => {
            setIsCoursesLoading(true);
            try {
                const response = await courseService.getAllCourses(1);
                const coursesList = response.data.map((c) => ({ id: c.id, title: c.title }));
                setCourses(coursesList);
                // If we have a courseId in the URL, select it automatically
                if (urlCourseId) {
                    const id = parseInt(urlCourseId);
                    setSelectedCourseId(id);
                    fetchSections(id);
                }
            } catch (error: any) {
                toast({ title: 'Error', description: 'Failed to load courses', variant: 'destructive' });
            } finally {
                setIsCoursesLoading(false);
            }
        };
        fetchCourses();
    }, [urlCourseId]);

    // Load sections when a course is selected
    const fetchSections = async (courseId: number) => {
        setIsLoading(true);
        setSections([]);
        try {
            const data = await instructorSectionService.getAll(courseId);
            // API may return { data: [...] } or directly [...]
            const list = Array.isArray(data) ? data : (data as any).data ?? [];
            setSections(list);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'User does not have the right roles.',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleCourseChange = (value: string) => {
        const id = parseInt(value);
        setSelectedCourseId(id);
        fetchSections(id);
    };

    const handleAdd = () => {
        setEditingSection(null);
        setFormTitle('');
        setFormOrder('');
        setDialogOpen(true);
    };

    const handleEdit = (section: Section) => {
        setEditingSection(section);
        setFormTitle(section.title);
        setFormOrder(String(section.order));
        setDialogOpen(true);
    };

    const handleDeleteClick = (section: Section) => {
        setSectionToDelete(section);
        setDeleteDialogOpen(true);
    };

    const handleSubmit = async () => {
        if (!selectedCourseId) return;
        if (!formTitle.trim()) {
            toast({ title: 'Validation', description: 'Title is required', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        try {
            const payload = { title: formTitle.trim(), order: formOrder ? parseInt(formOrder) : undefined };
            if (editingSection) {
                await instructorSectionService.update(selectedCourseId, editingSection.id, payload);
                toast({ title: 'Success', description: 'Section updated successfully' });
            } else {
                await instructorSectionService.create(selectedCourseId, payload);
                toast({ title: 'Success', description: 'Section created successfully' });
            }
            setDialogOpen(false);
            fetchSections(selectedCourseId);
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to save section', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!sectionToDelete || !selectedCourseId) return;
        setIsSubmitting(true);
        try {
            await instructorSectionService.delete(selectedCourseId, sectionToDelete.id);
            toast({ title: 'Success', description: 'Section deleted successfully' });
            setDeleteDialogOpen(false);
            setSectionToDelete(null);
            fetchSections(selectedCourseId);
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to delete section', variant: 'destructive' });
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
                    <main className="flex-1 p-6">
                        <div className="max-w-7xl mx-auto space-y-6">
                            {/* Page Header */}
                            {/* Page Header */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <LayoutList className="h-8 w-8" />
                                    <div>
                                        <h1 className="text-3xl font-bold">Sections Management</h1>
                                        <p className="text-muted-foreground">Manage course sections as an instructor</p>
                                    </div>
                                </div>
                                {/* Show Create button at the top if a course is selected */}
                                {selectedCourseId && (
                                    <Button onClick={handleAdd}>+ Add New Section</Button>
                                )}
                            </div>

                            {/* Course Selector */}
                            {!urlCourseId && (
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="flex items-center gap-4">
                                            <div className="flex-1 max-w-sm">
                                                <Label className="mb-2 block">Select Course</Label>
                                                <Select onValueChange={handleCourseChange} disabled={isCoursesLoading}>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={isCoursesLoading ? 'Loading courses...' : 'Choose a course'} />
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
                                            {selectedCourseId && (
                                                <div className="pt-6">
                                                    <Button onClick={handleAdd}>+ Add Section</Button>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Sections Table */}
                            <Card>
                                <CardContent className="pt-6">
                                    {!selectedCourseId ? (
                                        <p className="text-center text-muted-foreground py-8">
                                            Please select a course to view its sections.
                                        </p>
                                    ) : isLoading ? (
                                        <p className="text-center text-muted-foreground py-8">Loading sections...</p>
                                    ) : sections.length === 0 ? (
                                        <p className="text-center text-muted-foreground py-8">No sections available for this course yet.</p>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Title</TableHead>
                                                    <TableHead>Order</TableHead>
                                                    <TableHead>Lessons</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {sections.map((section) => (
                                                    <TableRow key={section.id}>
                                                        <TableCell>{section.id}</TableCell>
                                                        <TableCell className="font-medium">{section.title}</TableCell>
                                                        <TableCell>{section.order}</TableCell>
                                                        <TableCell>{section.lessons?.length ?? 0}</TableCell>
                                                        <TableCell className="text-right space-x-2">
                                                            {/* Manage Lessons Button */}
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
                                                                onClick={() => navigate(`/instructor/lessons?sectionId=${section.id}`)}
                                                            >
                                                                <Edit className="h-4 w-4 mr-1" /> Manage Lessons
                                                            </Button>

                                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(section)}>
                                                                <Edit className="h-4 w-4 mr-1" /> Edit
                                                            </Button>
                                                            <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(section)}>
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
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingSection ? 'Edit Section' : 'Add New Section'}</DialogTitle>
                        <DialogDescription>
                            {editingSection ? 'Update the section details.' : 'Create a new section for this course.'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div>
                            <Label htmlFor="section-title">Title *</Label>
                            <Input
                                id="section-title"
                                placeholder="Enter section title"
                                value={formTitle}
                                onChange={(e) => setFormTitle(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="section-order">Order</Label>
                            <Input
                                id="section-order"
                                type="number"
                                placeholder="e.g. 1"
                                value={formOrder}
                                onChange={(e) => setFormOrder(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : editingSection ? 'Update' : 'Create'}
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
                            This will permanently delete the section "{sectionToDelete?.title}". This action cannot be undone.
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
