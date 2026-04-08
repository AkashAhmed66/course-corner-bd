import { useState, useRef } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { toast } from 'sonner';
import { BookOpen, Users, Award } from 'lucide-react';
import { instructorApplicationService } from '@/services/instructorApplicationService';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';

const benefits = [
    { icon: <BookOpen className="h-7 w-7 text-[#426384]" />, title: 'Share Your Knowledge', desc: 'Teach thousands of learners across Bangladesh.' },
    { icon: <Users className="h-7 w-7 text-[#426384]" />, title: 'Grow Your Audience', desc: 'Build your personal brand as an expert instructor.' },
    { icon: <Award className="h-7 w-7 text-[#426384]" />, title: 'Earn Revenue', desc: 'Get paid for every enrolled student in your courses.' },
];

const TeachOnNBM = () => {
    const { isAuthenticated, hasRole, user } = useAuth();
    const isInstructor = hasRole('instructor') || user?.roles?.some((role: any) => role?.name?.toLowerCase() === 'instructor');
    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        expertise: '',
        bio: '',
    });
    const [cvFile, setCvFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.expertise || !cvFile) {
            toast.error('Please fill in all required fields.');
            return;
        }
        setSubmitting(true);
        try {
            await instructorApplicationService.submitApplication({
                name: form.name,
                email: form.email,
                phone: form.phone,
                expertise: form.expertise,
                bio: form.bio,
                cv_file: cvFile,
            });
            toast.success('Application submitted! We will contact you soon.');
            setForm({ name: '', email: '', phone: '', expertise: '', bio: '' });
            setCvFile(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (err: any) {
            toast.error(err?.message || 'Failed to submit application. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <SidebarProvider>
            <div className="min-h-screen flex w-full">
                {isAuthenticated && <AppSidebar />}
                <div className="flex-1 flex flex-col">
                    <Header />
                    <main className="flex-1 w-full">
                    {isInstructor ? (
                        <section className="container py-16">
                            <Card>
                                <CardContent className="py-14 text-center space-y-3">
                                    <h2 className="text-2xl font-bold">This Page Is Not Available</h2>
                                    <p className="text-muted-foreground">
                                        You already have instructor access, so you do not need to apply again.
                                    </p>
                                </CardContent>
                            </Card>
                        </section>
                    ) : (
                    <>
                    {/* Hero */}
                    <section className="bg-gradient-to-br from-[#1a2e44] to-[#426384] py-20 text-white text-center">
                        <h1 className="text-4xl font-extrabold mb-3">Teach On NBM Academy</h1>
                        <p className="text-gray-300 text-lg max-w-xl mx-auto">
                            Join our growing community of instructors and make an impact. Share what you know and help others grow.
                        </p>
                    </section>

                    {/* Benefits */}
                    <section className="container py-12">
                        <div className="grid gap-6 sm:grid-cols-3 mb-14">
                            {benefits.map((b) => (
                                <div key={b.title} className="flex flex-col items-center text-center p-6 rounded-2xl border bg-white shadow-sm hover:shadow-md transition-shadow">
                                    <div className="mb-3">{b.icon}</div>
                                    <h3 className="font-bold text-lg mb-1">{b.title}</h3>
                                    <p className="text-muted-foreground text-sm">{b.desc}</p>
                                </div>
                            ))}
                        </div>

                        {/* Application Form */}
                        <div className="max-w-2xl mx-auto bg-white rounded-2xl border shadow-md p-8">
                            <h2 className="text-2xl font-bold mb-6 text-[#426384]">Apply to Become an Instructor</h2>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Full Name <span className="text-red-500">*</span></label>
                                    <Input name="name" value={form.name} onChange={handleChange} placeholder="Your full name" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Email Address <span className="text-red-500">*</span></label>
                                    <Input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Phone Number</label>
                                    <Input name="phone" value={form.phone} onChange={handleChange} placeholder="+880..." />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Expertise / Subject Area <span className="text-red-500">*</span></label>
                                    <Input name="expertise" value={form.expertise} onChange={handleChange} placeholder="e.g. Web Development, Graphic Design..." required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Brief Bio & Teaching Experience</label>
                                    <textarea
                                        name="bio"
                                        value={form.bio}
                                        onChange={handleChange}
                                        rows={4}
                                        placeholder="Tell us about yourself and your experience..."
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Upload CV <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        required
                                        onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                                        className="text-sm text-gray-600"
                                    />
                                    {!cvFile && (
                                        <p className="text-xs text-muted-foreground mt-1">PDF, DOC, or DOCX required</p>
                                    )}
                                </div>
                                <Button type="submit" className="w-full" disabled={submitting}>
                                    {submitting ? 'Submitting...' : 'Submit Application'}
                                </Button>
                            </form>
                        </div>
                    </section>
                    </>
                    )}
                    </main>
                    <Footer />
                </div>
            </div>
        </SidebarProvider>
    );
};

export default TeachOnNBM;