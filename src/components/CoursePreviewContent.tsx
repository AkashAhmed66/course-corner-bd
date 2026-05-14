import { Clock, Users, BookOpen, Award, PlayCircle, FileText, HelpCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CourseDetail as CourseDetailType } from '@/types/course';
import { useLanguage } from '@/contexts/LanguageContext';
import { UserProfileLink } from '@/components/UserProfileLink';
import { resolveAssetUrl } from '@/lib/asset';

interface CoursePreviewContentProps {
    course: CourseDetailType;
}

export const CoursePreviewContent = ({ course }: CoursePreviewContentProps) => {
    const { t } = useLanguage();

    const getEffectiveType = (type: string) => (type === 'video' ? 'resource' : type);

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours > 0) {
            return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
        }
        return `${mins}m`;
    };

    return (
        <div className="w-full">
            {/* Hero Image */}
            <div className="relative h-[300px] w-full overflow-hidden rounded-xl mb-8">
                <img
                    src={resolveAssetUrl(course.thumbnail)}
                    alt={course.title}
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://placehold.co/1200x400?text=Course+Image';
                    }}
                    className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
            </div>

            <div className="mb-4">
                <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/20 border-none px-3 py-1">
                    {course.category?.name}
                </Badge>
                <h1 className="mb-4 text-3xl font-extrabold tracking-tight">{course.title}</h1>
                                <p className="text-lg text-muted-foreground font-medium">
                                    by <UserProfileLink userId={course.instructor?.id} name={course.instructor?.name || 'Instructor'} />
                                </p>
            </div>

            <div className="mb-8 flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-full">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{formatDuration(course.duration)}</span>
                </div>
                {course.total_students !== undefined && (
                    <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-full">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{course.total_students.toLocaleString()} students</span>
                    </div>
                )}
                <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-full">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{course.sections?.length || 0} sections</span>
                </div>
                {course.average_rating && (
                    <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-full">
                        <Award className="h-4 w-4 text-yellow-500" />
                        <span className="font-medium">{Number(course.average_rating).toFixed(1)} rating</span>
                    </div>
                )}
            </div>

            <Separator className="my-8" />

            {/* Course Description */}
            <section className="mb-10">
                <h2 className="mb-4 text-2xl font-bold tracking-tight">{t('courseDetails')}</h2>
                <div
                    className="prose max-w-none text-muted-foreground leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: course.description }}
                />
            </section>

            {/* Course What you will learn */}
            {course.what_you_will_learn && (
                <section className="mb-10">
                    <h2 className="mb-4 text-2xl font-bold tracking-tight">What You Will Learn</h2>
                    <div
                        className="prose max-w-none text-muted-foreground leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: course.what_you_will_learn }}
                    />
                </section>
            )}

            {/* Course Content / Sections */}
            <section className="mb-10">
                <h2 className="mb-4 text-2xl font-bold tracking-tight">{t('courseParts')}</h2>
                <div className="space-y-4">
                    <Accordion type="single" collapsible className="w-full">
                        {course.sections?.map((section, index) => (
                            <AccordionItem key={section.id} value={`section-${section.id}`} className="border rounded-lg mb-2 px-4 shadow-sm">
                                <AccordionTrigger className="hover:no-underline py-4">
                                    <div className="flex items-center gap-3 text-left">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary border border-primary/20">
                                            {index + 1}
                                        </span>
                                        <span className="font-semibold text-foreground/90">{section.title}</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <div className="space-y-1.5 pb-4 pl-10">
                                        {section.lessons?.map((lesson) => (
                                            <div key={lesson.id} className="flex items-center justify-between rounded-md p-2.5 transition-colors hover:bg-muted/60">
                                                <div className="flex items-center gap-3">
                                                    {getEffectiveType(lesson.type) === 'resource' ? <PlayCircle className="h-4 w-4 text-blue-500" /> :
                                                        getEffectiveType(lesson.type) === 'quiz' ? <HelpCircle className="h-4 w-4 text-orange-500" /> :
                                                            <FileText className="h-4 w-4 text-green-500" />}
                                                    <span className="text-sm font-medium text-foreground/80">{lesson.title}</span>
                                                </div>
                                                <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded uppercase">
                                                    {getEffectiveType(lesson.type)} • {formatDuration(lesson.duration)}
                                                </span>
                                            </div>
                                        ))}
                                        {(!section.lessons || section.lessons.length === 0) && (
                                            <p className="text-sm text-muted-foreground italic py-2">No lessons yet.</p>
                                        )}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>

                    {(!course.sections || course.sections.length === 0) && (
                        <div className="bg-muted/30 border border-dashed rounded-lg py-12 text-center text-muted-foreground">
                            Course content is being updated.
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};
