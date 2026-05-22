import { useMemo, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { Edit, Trash2, BookOpen } from 'lucide-react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { instructorCourseService, instructorLessonService, instructorSectionService } from '@/services/instructorService';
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
import { Checkbox } from '@/components/ui/checkbox';
import {
    RadioGroup,
    RadioGroupItem,
} from '@/components/ui/radio-group';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { TableSkeleton } from '@/components/loading/PageSkeletons';
import { QuizQuestion, QuizQuestionType } from '@/types/course';

type CourseItem = {
    id: number;
    title: string;
};

type QuizQuestionForm = {
    question: string;
    questionType: QuizQuestionType;
    options: string[];
    correctAnswers: number[];
};

const createQuizQuestion = (): QuizQuestionForm => ({
    question: '',
    questionType: 'single_answer',
    options: ['', ''],
    correctAnswers: [0],
});

const normalizeOptionList = (options: string[] | undefined, questionType: QuizQuestionType): string[] => {
    if (questionType === 'yes_no') {
        return ['Yes', 'No'];
    }

    const normalized = Array.isArray(options) ? options.map((option) => option ?? '').slice() : [];
    while (normalized.length < 2) {
        normalized.push('');
    }

    return normalized;
};

const normalizeCorrectAnswers = (question: QuizQuestion): number[] => {
    if (Array.isArray(question.correctAnswers) && question.correctAnswers.length > 0) {
        return question.correctAnswers.map((answer) => Number(answer)).filter((answer) => Number.isInteger(answer));
    }

    if (typeof question.correctAnswer === 'number') {
        return [question.correctAnswer];
    }

    return [0];
};

const normalizeQuizQuestionType = (question: QuizQuestion): QuizQuestionType => {
    const explicitType = question.questionType;
    if (explicitType === 'yes_no' || explicitType === 'single_answer' || explicitType === 'multiple_answer') {
        return explicitType;
    }

    if (Array.isArray(question.correctAnswers) && question.correctAnswers.length > 1) {
        return 'multiple_answer';
    }

    return 'single_answer';
};

const normalizeLessonType = (lesson: Lesson): 'article' | 'resource' | 'quiz' => {
    if (lesson.type === 'video') return 'resource';
    return lesson.type as 'article' | 'resource' | 'quiz';
};

const normalizeResourceType = (lesson: Lesson): 'pdf' | 'pptx' | 'video_link' | 'video_file' => {
    if (lesson.resource_type && ['pdf', 'pptx', 'video_link', 'video_file'].includes(lesson.resource_type)) {
        return lesson.resource_type as 'pdf' | 'pptx' | 'video_link' | 'video_file';
    }

    if (lesson.video_file_path) return 'video_file';
    if (lesson.video_url) return 'video_link';
    if (lesson.pptx_file_path) return 'pptx';
    return 'pdf';
};

const normalizeQuizQuestions = (questions?: Lesson['quiz_questions']): QuizQuestionForm[] => {
    if (!questions || questions.length === 0) {
        return [createQuizQuestion()];
    }

    return questions.map((question) => ({
        question: question.question || '',
        questionType: normalizeQuizQuestionType(question),
        options: normalizeOptionList(
            Array.isArray(question.options) ? question.options.map((option) => String(option ?? '')) : [],
            normalizeQuizQuestionType(question)
        ),
        correctAnswers: normalizeCorrectAnswers(question),
    }));
};

export default function InstructorLessons() {
    const { isAuthenticated } = useAuth();
    const { toast } = useToast();
    const [searchParams] = useSearchParams();
    const urlSectionId = searchParams.get('sectionId');
    const queryClient = useQueryClient();
    const sectionIdFromUrl = useMemo(() => {
        if (!urlSectionId) return null;
        const parsed = parseInt(urlSectionId, 10);
        return Number.isNaN(parsed) ? null : parsed;
    }, [urlSectionId]);

    const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
    const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
    const effectiveSectionId = sectionIdFromUrl ?? selectedSectionId;

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

    const [formTitle, setFormTitle] = useState('');
    const [formType, setFormType] = useState<'article' | 'resource' | 'quiz'>('article');
    const [formResourceType, setFormResourceType] = useState<'pdf' | 'pptx' | 'video_link' | 'video_file'>('pdf');
    const [formContent, setFormContent] = useState('');
    const [formVideoUrl, setFormVideoUrl] = useState('');
    const [formVideoFile, setFormVideoFile] = useState<File | null>(null);
    const [formPdfFile, setFormPdfFile] = useState<File | null>(null);
    const [formPptxFile, setFormPptxFile] = useState<File | null>(null);
    const [formDuration, setFormDuration] = useState('');
    const [formOrder, setFormOrder] = useState('');
    const [formIsPreview, setFormIsPreview] = useState(false);
    const [formQuizQuestions, setFormQuizQuestions] = useState<QuizQuestionForm[]>([createQuizQuestion()]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null);

    const { data: courses = [], isPending: isCoursesLoading } = useQuery<CourseItem[]>({
        queryKey: ['instructor', 'courses'],
        enabled: isAuthenticated,
        queryFn: async () => {
            const response = await instructorCourseService.getMyCourses();
            const list = Array.isArray(response) ? response : (response as any).data ?? [];
            return list.map((course: any) => ({ id: course.id, title: course.title }));
        },
    });

    const { data: sections = [], isPending: isSectionsLoading } = useQuery<Section[]>({
        queryKey: ['instructor', 'sections', selectedCourseId],
        enabled: !!selectedCourseId,
        queryFn: async () => {
            const response = await instructorSectionService.getAll(selectedCourseId as number);
            return Array.isArray(response) ? response : (response as any).data ?? [];
        },
    });

    const { data: lessons = [], isPending: isLessonsLoading } = useQuery<Lesson[]>({
        queryKey: ['instructor', 'lessons', effectiveSectionId],
        enabled: !!effectiveSectionId,
        queryFn: async () => {
            const response = await instructorLessonService.getAll(effectiveSectionId as number);
            return Array.isArray(response) ? response : (response as any).data ?? [];
        },
    });

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    const handleCourseChange = async (value: string) => {
        const courseId = parseInt(value, 10);
        setSelectedCourseId(courseId);
        setSelectedSectionId(null);
    };

    const handleSectionChange = async (value: string) => {
        const sectionId = parseInt(value, 10);
        setSelectedSectionId(sectionId);
    };

    const resetForm = () => {
        setFormTitle('');
        setFormType('article');
        setFormResourceType('pdf');
        setFormContent('');
        setFormVideoUrl('');
        setFormVideoFile(null);
        setFormPdfFile(null);
        setFormPptxFile(null);
        setFormDuration('');
        setFormOrder('');
        setFormIsPreview(false);
        setFormQuizQuestions([createQuizQuestion()]);
    };

    const handleAdd = () => {
        setEditingLesson(null);
        resetForm();
        setDialogOpen(true);
    };

    const handleEdit = (lesson: Lesson) => {
        setEditingLesson(lesson);
        setFormTitle(lesson.title);
        setFormType(normalizeLessonType(lesson));
        setFormResourceType(normalizeResourceType(lesson));
        setFormContent(lesson.content ?? '');
        setFormVideoUrl(lesson.video_url ?? '');
        setFormVideoFile(null);
        setFormPdfFile(null);
        setFormPptxFile(null);
        setFormDuration(String(lesson.duration ?? ''));
        setFormOrder(String(lesson.order ?? ''));
        setFormIsPreview(lesson.is_preview);
        setFormQuizQuestions(normalizeQuizQuestions(lesson.quiz_questions));
        setDialogOpen(true);
    };

    const updateQuizQuestion = (questionIndex: number, nextQuestion: Partial<QuizQuestionForm>) => {
        setFormQuizQuestions((previous) =>
            previous.map((question, index) => (index === questionIndex ? { ...question, ...nextQuestion } : question))
        );
    };

    const updateQuizQuestionType = (questionIndex: number, questionType: QuizQuestionType) => {
        setFormQuizQuestions((previous) =>
            previous.map((question, index) => {
                if (index !== questionIndex) return question;

                if (questionType === 'yes_no') {
                    return {
                        ...question,
                        questionType,
                        options: ['Yes', 'No'],
                        correctAnswers: [0],
                    };
                }

                const nextOptions = normalizeOptionList(question.options, questionType);
                const nextCorrectAnswers = questionType === 'multiple_answer'
                    ? (question.correctAnswers.length > 0 ? question.correctAnswers : [0])
                    : [question.correctAnswers[0] ?? 0];

                return {
                    ...question,
                    questionType,
                    options: nextOptions,
                    correctAnswers: Array.from(new Set(nextCorrectAnswers)),
                };
            })
        );
    };

    const updateQuizOption = (questionIndex: number, optionIndex: number, value: string) => {
        setFormQuizQuestions((previous) =>
            previous.map((question, index) => {
                if (index !== questionIndex) return question;
                if (question.questionType === 'yes_no') return question;

                const options = [...question.options];
                options[optionIndex] = value;
                return { ...question, options };
            })
        );
    };

    const addQuizOption = (questionIndex: number) => {
        setFormQuizQuestions((previous) =>
            previous.map((question, index) => {
                if (index !== questionIndex || question.questionType === 'yes_no') return question;
                return { ...question, options: [...question.options, ''] };
            })
        );
    };

    const removeQuizOption = (questionIndex: number, optionIndex: number) => {
        setFormQuizQuestions((previous) =>
            previous.map((question, index) => {
                if (index !== questionIndex || question.questionType === 'yes_no' || question.options.length <= 2) {
                    return question;
                }

                const options = question.options.filter((_, currentIndex) => currentIndex !== optionIndex);
                let correctAnswers = question.correctAnswers
                    .filter((answer) => answer !== optionIndex)
                    .map((answer) => (answer > optionIndex ? answer - 1 : answer));

                if (correctAnswers.length === 0) {
                    correctAnswers = [0];
                }

                return { ...question, options, correctAnswers };
            })
        );
    };

    const toggleQuizCorrectAnswer = (questionIndex: number, optionIndex: number, checked: boolean) => {
        setFormQuizQuestions((previous) =>
            previous.map((question, index) => {
                if (index !== questionIndex) return question;

                if (question.questionType === 'multiple_answer') {
                    const nextCorrectAnswers = checked
                        ? Array.from(new Set([...question.correctAnswers, optionIndex])).sort((left, right) => left - right)
                        : question.correctAnswers.filter((answer) => answer !== optionIndex);

                    return {
                        ...question,
                        correctAnswers: nextCorrectAnswers.length > 0 ? nextCorrectAnswers : [optionIndex],
                    };
                }

                return checked
                    ? { ...question, correctAnswers: [optionIndex] }
                    : question;
            })
        );
    };

    const addQuizQuestion = () => {
        setFormQuizQuestions((previous) => [...previous, createQuizQuestion()]);
    };

    const removeQuizQuestion = (questionIndex: number) => {
        setFormQuizQuestions((previous) => (previous.length === 1 ? previous : previous.filter((_, index) => index !== questionIndex)));
    };

    const handleDeleteClick = (lesson: Lesson) => {
        setLessonToDelete(lesson);
        setDeleteDialogOpen(true);
    };

    const handleSubmit = async () => {
        if (!effectiveSectionId) return;

        if (!formTitle.trim()) {
            toast({ title: 'Validation', description: 'Title is required', variant: 'destructive' });
            return;
        }

        if (!formDuration.trim()) {
            toast({ title: 'Validation', description: 'Duration is required', variant: 'destructive' });
            return;
        }

        if (formType === 'article' && !formContent.trim()) {
            toast({ title: 'Validation', description: 'Article content is required.', variant: 'destructive' });
            return;
        }

        let quizQuestions: unknown = undefined;
        if (formType === 'quiz') {
            const normalizedQuestions = formQuizQuestions.map((question, questionIndex) => {
                const questionText = question.question.trim();
                const questionType = question.questionType;
                const options = questionType === 'yes_no'
                    ? ['Yes', 'No']
                    : question.options.map((option) => option.trim()).filter(Boolean);
                const correctAnswers = Array.from(
                    new Set(question.correctAnswers.map((answer) => Number(answer)).filter((answer) => Number.isInteger(answer)))
                ).filter((answer) => answer >= 0 && answer < options.length);

                if (!questionText) {
                    throw new Error(`Question ${questionIndex + 1} requires text.`);
                }

                if (questionType !== 'yes_no' && options.length < 2) {
                    throw new Error(`Question ${questionIndex + 1} must have at least two options.`);
                }

                if (questionType === 'single_answer' || questionType === 'yes_no') {
                    if (correctAnswers.length !== 1) {
                        throw new Error(`Question ${questionIndex + 1} must have exactly one correct answer.`);
                    }
                }

                if (questionType === 'multiple_answer' && correctAnswers.length < 1) {
                    throw new Error(`Question ${questionIndex + 1} must have at least one correct answer.`);
                }

                return {
                    question: questionText,
                    questionType,
                    options,
                    correctAnswers,
                    correctAnswer: correctAnswers[0] ?? null,
                };
            });

            quizQuestions = normalizedQuestions;
        }

        if (formType === 'resource') {
            if (formResourceType === 'video_link' && !formVideoUrl.trim()) {
                toast({ title: 'Validation', description: 'Video link is required.', variant: 'destructive' });
                return;
            }
            if (formResourceType === 'video_file' && !editingLesson && !formVideoFile) {
                toast({ title: 'Validation', description: 'Video file is required.', variant: 'destructive' });
                return;
            }
            if (formResourceType === 'pdf' && !editingLesson && !formPdfFile) {
                toast({ title: 'Validation', description: 'PDF file is required.', variant: 'destructive' });
                return;
            }
            if (formResourceType === 'pptx' && !editingLesson && !formPptxFile) {
                toast({ title: 'Validation', description: 'PPTX file is required.', variant: 'destructive' });
                return;
            }
        }

        setIsSubmitting(true);
        try {
            const payload = {
                title: formTitle.trim(),
                type: formType,
                resource_type: formType === 'resource' ? formResourceType : undefined,
                duration: parseInt(formDuration, 10) || 0,
                content: formType === 'article' ? formContent : undefined,
                video_url: formType === 'resource' && formResourceType === 'video_link' ? formVideoUrl : undefined,
                order: formOrder ? parseInt(formOrder, 10) : undefined,
                is_preview: formIsPreview,
                video_file: formType === 'resource' && formResourceType === 'video_file' ? formVideoFile : null,
                pdf_file: formType === 'resource' && formResourceType === 'pdf' ? formPdfFile : null,
                attachment_file: null,
                pptx_file: formType === 'resource' && formResourceType === 'pptx' ? formPptxFile : null,
                quiz_questions: formType === 'quiz' ? quizQuestions : undefined,
            };

            if (editingLesson) {
                await instructorLessonService.update(effectiveSectionId, editingLesson.id, payload);
                toast({ title: 'Success', description: 'Lesson updated successfully' });
            } else {
                await instructorLessonService.create(effectiveSectionId, payload);
                toast({ title: 'Success', description: 'Lesson created successfully' });
            }

            setDialogOpen(false);
            resetForm();
            await queryClient.invalidateQueries({ queryKey: ['instructor', 'lessons', effectiveSectionId] });
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error?.message || 'Failed to save lesson',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!lessonToDelete || !effectiveSectionId) return;
        setIsSubmitting(true);
        try {
            await instructorLessonService.delete(effectiveSectionId, lessonToDelete.id);
            toast({ title: 'Success', description: 'Lesson deleted successfully' });
            setDeleteDialogOpen(false);
            setLessonToDelete(null);
            await queryClient.invalidateQueries({ queryKey: ['instructor', 'lessons', effectiveSectionId] });
        } catch (error: any) {
            toast({ title: 'Error', description: error.message || 'Failed to delete lesson', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const typeColors: Record<string, string> = {
        article: 'bg-green-100 text-green-800',
        resource: 'bg-blue-100 text-blue-800',
        quiz: 'bg-purple-100 text-purple-800',
        video: 'bg-blue-100 text-blue-800',
    };

    return (
        <SidebarProvider>
            <div className="min-h-screen flex w-full">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                    <Header />
                    <main className="flex-1 p-6">
                        <div className="max-w-7xl mx-auto space-y-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <BookOpen className="h-8 w-8 text-primary" />
                                    <div>
                                        <h1 className="text-3xl font-bold">Lessons Management</h1>
                                        <p className="text-muted-foreground">Manage course lessons as an instructor</p>
                                    </div>
                                </div>
                                {effectiveSectionId && <Button onClick={handleAdd}>+ Add New Lesson</Button>}
                            </div>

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
                                                <Select onValueChange={handleSectionChange} disabled={!selectedCourseId || isSectionsLoading}>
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

                                            {effectiveSectionId && <Button onClick={handleAdd}>+ Add Lesson</Button>}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            <Card>
                                <CardContent className="pt-6">
                                    {(!selectedCourseId && !urlSectionId) ? (
                                        <p className="text-center text-muted-foreground py-8">Please select a course to get started.</p>
                                    ) : !effectiveSectionId ? (
                                        <p className="text-center text-muted-foreground py-8">Please select a section to view its lessons.</p>
                                    ) : isLessonsLoading ? (
                                        <TableSkeleton rows={6} columns={6} />
                                    ) : lessons.length === 0 ? (
                                        <p className="text-center text-muted-foreground py-8">No lessons available.</p>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>SL No</TableHead>
                                                    <TableHead>Title</TableHead>
                                                    <TableHead>Type</TableHead>
                                                    <TableHead>Order</TableHead>
                                                    <TableHead>Preview</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {lessons.map((lesson, index) => (
                                                    <TableRow key={lesson.id}>
                                                        <TableCell>{index + 1}</TableCell>
                                                        <TableCell className="font-medium">{lesson.title}</TableCell>
                                                        <TableCell>
                                                            <span className={`px-2 py-1 rounded text-xs font-medium ${typeColors[lesson.type] ?? ''}`}>
                                                                {lesson.type === 'video' ? 'resource' : lesson.type}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>{lesson.order}</TableCell>
                                                        <TableCell>
                                                            <Badge variant={lesson.is_preview ? 'default' : 'secondary'}>{lesson.is_preview ? 'Yes' : 'No'}</Badge>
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

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingLesson ? 'Edit Lesson' : 'Add New Lesson'}</DialogTitle>
                        <DialogDescription>{editingLesson ? 'Update the lesson details.' : 'Create a new lesson for this section.'}</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pr-2">
                        <div>
                            <Label htmlFor="lesson-title">Title *</Label>
                            <Input id="lesson-title" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="mt-1" />
                        </div>

                        <div>
                            <Label htmlFor="lesson-type">Type</Label>
                            <Select value={formType} onValueChange={(value) => setFormType(value as 'article' | 'resource' | 'quiz')}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="article">Article</SelectItem>
                                    <SelectItem value="resource">Resource</SelectItem>
                                    <SelectItem value="quiz">Quiz</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {formType === 'article' && (
                            <div>
                                <Label htmlFor="lesson-content">Content</Label>
                                <Textarea
                                    id="lesson-content"
                                    value={formContent}
                                    onChange={(e) => setFormContent(e.target.value)}
                                    className="mt-1"
                                    rows={5}
                                    placeholder="Write article content"
                                />
                            </div>
                        )}

                        {formType === 'resource' && (
                            <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                                <div>
                                    <Label htmlFor="lesson-resource-type">Resource Type</Label>
                                    <Select value={formResourceType} onValueChange={(value) => setFormResourceType(value as 'pdf' | 'pptx' | 'video_link' | 'video_file')}>
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pdf">PDF</SelectItem>
                                            <SelectItem value="pptx">PPTX</SelectItem>
                                            <SelectItem value="video_link">Video Link</SelectItem>
                                            <SelectItem value="video_file">Video File</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {formResourceType === 'pdf' && (
                                    <div>
                                        <Label htmlFor="lesson-pdf-file">Upload PDF</Label>
                                        <Input id="lesson-pdf-file" type="file" accept=".pdf" className="mt-1" onChange={(e) => setFormPdfFile(e.target.files?.[0] || null)} />
                                    </div>
                                )}

                                {formResourceType === 'pptx' && (
                                    <div>
                                        <Label htmlFor="lesson-pptx-file">Upload PPTX</Label>
                                        <Input id="lesson-pptx-file" type="file" accept=".ppt,.pptx" className="mt-1" onChange={(e) => setFormPptxFile(e.target.files?.[0] || null)} />
                                    </div>
                                )}

                                {formResourceType === 'video_link' && (
                                    <div>
                                        <Label htmlFor="lesson-video-url">Video Link</Label>
                                        <Input
                                            id="lesson-video-url"
                                            value={formVideoUrl}
                                            onChange={(e) => setFormVideoUrl(e.target.value)}
                                            className="mt-1"
                                            placeholder="https://youtube.com/..."
                                        />
                                    </div>
                                )}

                                {formResourceType === 'video_file' && (
                                    <div>
                                        <Label htmlFor="lesson-video-file">Upload Video</Label>
                                        <Input id="lesson-video-file" type="file" accept="video/*" className="mt-1" onChange={(e) => setFormVideoFile(e.target.files?.[0] || null)} />
                                    </div>
                                )}
                            </div>
                        )}

                        {formType === 'quiz' && (
                            <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                                <div className="space-y-4">
                                    {formQuizQuestions.map((question, questionIndex) => (
                                        <div key={questionIndex} className="rounded-lg border bg-background p-4 space-y-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <p className="font-medium">Question {questionIndex + 1}</p>
                                                    <p className="text-xs text-muted-foreground">Choose the question type and configure the answer options below.</p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeQuizQuestion(questionIndex)}
                                                    disabled={formQuizQuestions.length === 1}
                                                >
                                                    Remove
                                                </Button>
                                            </div>

                                            <div>
                                                <Label>Question type</Label>
                                                <Select
                                                    value={question.questionType}
                                                    onValueChange={(value) => updateQuizQuestionType(questionIndex, value as QuizQuestionType)}
                                                >
                                                    <SelectTrigger className="mt-1">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="yes_no">Yes / No</SelectItem>
                                                        <SelectItem value="single_answer">Single answer</SelectItem>
                                                        <SelectItem value="multiple_answer">Multiple answer</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div>
                                                <Label>Question text</Label>
                                                <Textarea
                                                    className="mt-1"
                                                    rows={3}
                                                    value={question.question}
                                                    onChange={(e) => updateQuizQuestion(questionIndex, { question: e.target.value })}
                                                    placeholder="Enter the quiz question"
                                                />
                                            </div>

                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between gap-3">
                                                    <Label>Options</Label>
                                                    {question.questionType !== 'yes_no' && (
                                                        <Button type="button" variant="outline" size="sm" onClick={() => addQuizOption(questionIndex)}>
                                                            + Add Option
                                                        </Button>
                                                    )}
                                                </div>

                                                {question.questionType === 'yes_no' ? (
                                                    <RadioGroup
                                                        value={String(question.correctAnswers[0] ?? '')}
                                                        onValueChange={(value) => toggleQuizCorrectAnswer(questionIndex, parseInt(value, 10), true)}
                                                    >
                                                        <div className="grid gap-3 md:grid-cols-2">
                                                            {['Yes', 'No'].map((option, optionIndex) => (
                                                                <div key={option} className="flex items-center justify-between rounded-lg border bg-muted/10 px-4 py-3">
                                                                    <span className="text-sm font-medium">{option}</span>
                                                                    <label className="flex items-center gap-2 text-sm">
                                                                        <RadioGroupItem value={String(optionIndex)} id={`question-${questionIndex}-yesno-${optionIndex}`} />
                                                                        Correct
                                                                    </label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </RadioGroup>
                                                ) : question.questionType === 'multiple_answer' ? (
                                                    <div className="space-y-3">
                                                        {question.options.map((option, optionIndex) => (
                                                            <div key={optionIndex} className="flex flex-col gap-3 rounded-lg border p-3 md:flex-row md:items-center">
                                                                <div className="flex-1">
                                                                    <Label className="sr-only" htmlFor={`question-${questionIndex}-option-${optionIndex}`}>
                                                                        Option {optionIndex + 1}
                                                                    </Label>
                                                                    <Input
                                                                        id={`question-${questionIndex}-option-${optionIndex}`}
                                                                        value={option}
                                                                        onChange={(e) => updateQuizOption(questionIndex, optionIndex, e.target.value)}
                                                                        placeholder={`Option ${optionIndex + 1}`}
                                                                    />
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <label className="flex items-center gap-2 text-sm">
                                                                        <Checkbox
                                                                            checked={question.correctAnswers.includes(optionIndex)}
                                                                            onCheckedChange={(checked) => toggleQuizCorrectAnswer(questionIndex, optionIndex, checked === true)}
                                                                        />
                                                                        Correct
                                                                    </label>
                                                                    {question.options.length > 2 && (
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => removeQuizOption(questionIndex, optionIndex)}
                                                                        >
                                                                            Remove
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <RadioGroup
                                                        value={String(question.correctAnswers[0] ?? '')}
                                                        onValueChange={(value) => toggleQuizCorrectAnswer(questionIndex, parseInt(value, 10), true)}
                                                    >
                                                        <div className="space-y-3">
                                                            {question.options.map((option, optionIndex) => (
                                                                <div key={optionIndex} className="flex flex-col gap-3 rounded-lg border p-3 md:flex-row md:items-center">
                                                                    <div className="flex-1">
                                                                        <Label className="sr-only" htmlFor={`question-${questionIndex}-option-${optionIndex}`}>
                                                                            Option {optionIndex + 1}
                                                                        </Label>
                                                                        <Input
                                                                            id={`question-${questionIndex}-option-${optionIndex}`}
                                                                            value={option}
                                                                            onChange={(e) => updateQuizOption(questionIndex, optionIndex, e.target.value)}
                                                                            placeholder={`Option ${optionIndex + 1}`}
                                                                        />
                                                                    </div>
                                                                    <div className="flex items-center gap-3">
                                                                        <label className="flex items-center gap-2 text-sm">
                                                                            <RadioGroupItem value={String(optionIndex)} id={`question-${questionIndex}-correct-${optionIndex}`} />
                                                                            Correct
                                                                        </label>
                                                                        {question.options.length > 2 && (
                                                                            <Button
                                                                                type="button"
                                                                                variant="ghost"
                                                                                size="sm"
                                                                                onClick={() => removeQuizOption(questionIndex, optionIndex)}
                                                                            >
                                                                                Remove
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </RadioGroup>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end border-t pt-4">
                                    <Button type="button" variant="outline" onClick={addQuizQuestion}>
                                        + Add Question
                                    </Button>
                                </div>
                            </div>
                        )}

                        <div className="grid gap-4 md:grid-cols-3">
                            <div>
                                <Label htmlFor="lesson-order">Order</Label>
                                <Input id="lesson-order" type="number" value={formOrder} onChange={(e) => setFormOrder(e.target.value)} className="mt-1" />
                            </div>
                            <div>
                                <Label htmlFor="lesson-duration">Duration (minutes) *</Label>
                                <Input id="lesson-duration" type="number" value={formDuration} onChange={(e) => setFormDuration(e.target.value)} className="mt-1" />
                            </div>
                            <div>
                                <Label htmlFor="lesson-preview">Preview lesson</Label>
                                <Select value={formIsPreview ? 'yes' : 'no'} onValueChange={(value) => setFormIsPreview(value === 'yes')}>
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
