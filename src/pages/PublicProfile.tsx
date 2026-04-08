import { useMemo, type ReactNode } from 'react';
import { Navigate, useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Award, BookOpen, CalendarDays, ExternalLink, FileText, Globe2, GraduationCap, Mail, Phone, Users } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AppSidebar } from '@/components/AppSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { profileService, PublicProfile } from '@/services/profileService';
import { useAuth } from '@/contexts/AuthContext';

const normalizeAvatarSrc = (src?: string | null) => {
  if (!src) return null;
  return src.replace('/storage//storage/', '/storage/').replace('/storage/storage/', '/storage/');
};

const formatDate = (value?: string | null) => {
  if (!value) return 'N/A';
  try {
    return new Date(value).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return value;
  }
};

const PublicProfilePage = () => {
  const { userId } = useParams();
  const { isAuthenticated } = useAuth();

  const { data: profile, isPending, error } = useQuery<PublicProfile>({
    queryKey: ['public-profile', userId],
    enabled: !!userId,
    queryFn: () => profileService.getPublicProfile(userId as string),
  });

  const avatarSrc = useMemo(() => normalizeAvatarSrc(profile?.avatar_url || profile?.avatar), [profile?.avatar, profile?.avatar_url]);

  if (!userId) {
    return <Navigate to="/" />;
  }

  if (isPending) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full flex-col">
          <Header />
          <main className="flex-1">
            <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-primary/80 text-white">
              <div className="mx-auto max-w-7xl px-6 py-16 space-y-6">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-20 w-20 rounded-full bg-white/10" />
                  <div className="space-y-3">
                    <Skeleton className="h-8 w-64 bg-white/10" />
                    <Skeleton className="h-4 w-96 max-w-full bg-white/10" />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-24 rounded-2xl bg-white/10" />
                  ))}
                </div>
              </div>
            </section>
          </main>
        </div>
      </SidebarProvider>
    );
  }

  if (error || !profile) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full flex-col">
          <Header />
          <main className="flex-1 flex items-center justify-center px-6">
            <Card className="max-w-xl w-full shadow-lg">
              <CardContent className="py-12 text-center space-y-4">
                <h1 className="text-3xl font-bold">Public Profile Unavailable</h1>
                <p className="text-muted-foreground">
                  The profile you are trying to view is not available publicly.
                </p>
                <Link to="/">
                  <Button>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back Home
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </main>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full flex-col bg-gradient-to-b from-background via-background to-muted/20 md:flex-row">
        {isAuthenticated && <AppSidebar />}
        <div className="flex min-h-screen flex-1 flex-col">
        <Header />
        <main className="flex-1">
          <section className="relative overflow-hidden border-b">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_hsl(var(--primary)/0.18),_transparent_32%),linear-gradient(135deg,_hsl(var(--background))_0%,_hsl(var(--muted))_100%)]" />
            <div className="relative mx-auto max-w-7xl px-6 py-12 lg:py-16">
              <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                  <Avatar className="h-28 w-28 rounded-3xl border-4 border-background shadow-xl">
                    <AvatarImage src={avatarSrc || undefined} alt={profile.name} />
                    <AvatarFallback className="text-3xl font-semibold">{profile.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-4 max-w-3xl">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-4xl font-extrabold tracking-tight">{profile.name}</h1>
                        <Badge variant="outline" className="rounded-full border-primary/20 bg-primary/10 text-primary">
                          Public Profile
                        </Badge>
                      </div>
                      <p className="max-w-3xl text-base text-muted-foreground leading-7">
                        {profile.bio || 'This user has not added a bio yet.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-2 rounded-full border bg-background/90 px-3 py-1.5 shadow-sm">
                        <Mail className="h-4 w-4" /> {profile.email}
                      </span>
                      {profile.phone && (
                        <span className="inline-flex items-center gap-2 rounded-full border bg-background/90 px-3 py-1.5 shadow-sm">
                          <Phone className="h-4 w-4" /> {profile.phone}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-2 rounded-full border bg-background/90 px-3 py-1.5 shadow-sm">
                        <CalendarDays className="h-4 w-4" /> Member since {formatDate(profile.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[420px]">
                  <StatCard label="Courses" value={profile.stats.published_courses} icon={BookOpen} />
                  <StatCard label="Certificates" value={profile.stats.certificates} icon={Award} />
                  <StatCard label="Enrollments" value={profile.stats.enrollments} icon={GraduationCap} />
                  <StatCard label="Roles" value={profile.roles?.length || 0} icon={Users} />
                </div>
              </div>
            </div>
          </section>

          <div className="mx-auto max-w-7xl px-6 py-10 space-y-8">
            <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle>About</CardTitle>
                  <CardDescription>Contact and profile information</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <InfoPill label="Email" value={profile.email} />
                  <InfoPill label="Phone" value={profile.phone || 'Not shared'} />
                  <InfoPill label="Role" value={(profile.roles || []).join(', ') || 'Learner'} />
                  <InfoPill label="CV" value={profile.show_cv_public && profile.cv_file_url ? 'Available' : 'Hidden'} />
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Connect or explore</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button asChild className="w-full justify-between" variant="outline">
                    <Link to={`/public-profile/${profile.id}`}>
                      <span className="flex items-center gap-2"><Globe2 className="h-4 w-4" /> Refresh Profile</span>
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Button>
                  {profile.show_cv_public && profile.cv_file_url && (
                    <Button asChild className="w-full justify-between" variant="outline">
                      <a href={profile.cv_file_url} target="_blank" rel="noreferrer">
                        <span className="flex items-center gap-2"><FileText className="h-4 w-4" /> View CV</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  )}
                  {profile.show_social_links_public && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <SocialButton href={profile.facebook_url} label="Facebook" />
                      <SocialButton href={profile.linkedin_url} label="LinkedIn" />
                      <SocialButton href={profile.twitter_url} label="Twitter" />
                      <SocialButton href={profile.github_url} label="GitHub" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {profile.show_courses_public && profile.published_courses.length > 0 && (
              <SectionBlock title="Published Courses" description="Courses shared publicly by this instructor">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {profile.published_courses.map((course) => (
                    <Card key={course.id} className="overflow-hidden border-border/70 shadow-sm">
                      <div className="h-40 bg-muted overflow-hidden">
                        <img
                          src={course.thumbnail || 'https://placehold.co/1200x720?text=Course'}
                          alt={course.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <CardContent className="space-y-3 p-5">
                        {course.category && <Badge variant="secondary">{course.category.name}</Badge>}
                        <div>
                          <h3 className="text-lg font-semibold leading-tight">{course.title}</h3>
                          <p className="text-sm text-muted-foreground">{course.level} • {course.total_students} students</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-primary">${Number(course.price || 0).toFixed(2)}</span>
                          <Button asChild size="sm" variant="outline">
                            <Link to={`/course/${course.id}`}>View Course</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </SectionBlock>
            )}

            {profile.show_certificates_public && profile.certificates.length > 0 && (
              <SectionBlock title="Certificates" description="Verified achievements the user chose to display">
                <div className="grid gap-4 md:grid-cols-2">
                  {profile.certificates.map((certificate) => (
                    <Card key={certificate.id} className="shadow-sm">
                      <CardContent className="flex items-start gap-4 p-5">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                          <Award className="h-6 w-6" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="font-semibold">{certificate.course?.title || 'Certificate'}</p>
                          <p className="text-sm text-muted-foreground">Issued {formatDate(certificate.issued_at)}</p>
                          <p className="text-xs text-muted-foreground">{certificate.certificate_number}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </SectionBlock>
            )}

            {profile.show_enrollments_public && profile.enrollments.length > 0 && (
              <SectionBlock title="Current Enrollments" description="Active or recent learning progress">
                <div className="grid gap-4 md:grid-cols-2">
                  {profile.enrollments.map((enrollment) => (
                    <Card key={enrollment.id} className="shadow-sm">
                      <CardContent className="flex items-center gap-4 p-5">
                        <div className="h-16 w-16 overflow-hidden rounded-xl bg-muted">
                          <img
                            src={enrollment.course?.thumbnail || 'https://placehold.co/300x200?text=Course'}
                            alt={enrollment.course?.title || 'Course'}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="font-semibold leading-tight">{enrollment.course?.title || 'Course'}</p>
                          <p className="text-sm text-muted-foreground">Progress: {enrollment.progress}%</p>
                          <p className="text-xs text-muted-foreground">Enrolled {formatDate(enrollment.enrolled_at)}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </SectionBlock>
            )}

            {profile.published_courses.length === 0 && !profile.show_courses_public && profile.certificates.length === 0 && profile.enrollments.length === 0 && (
              <Card className="shadow-sm">
                <CardContent className="py-12 text-center text-muted-foreground">
                  Nothing has been made public on this profile yet.
                </CardContent>
              </Card>
            )}
          </div>
        </main>
        <Footer />
        </div>
      </div>
    </SidebarProvider>
  );
};

const StatCard = ({ label, value, icon: Icon }: { label: string; value: number; icon: any }) => (
  <div className="rounded-2xl border bg-background/90 p-4 shadow-sm backdrop-blur">
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">{label}</p>
        <p className="mt-2 text-2xl font-bold">{value}</p>
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </div>
);

const InfoPill = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border bg-muted/20 p-4">
    <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">{label}</p>
    <p className="mt-2 break-words text-sm font-medium">{value}</p>
  </div>
);

const SectionBlock = ({ title, description, children }: { title: string; description?: string; children: ReactNode }) => (
  <section className="space-y-4">
    <div className="space-y-1">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
    </div>
    {children}
  </section>
);

const SocialButton = ({ href, label }: { href?: string | null; label: string }) => {
  if (!href) {
    return (
      <div className="rounded-xl border border-dashed px-3 py-2 text-sm text-muted-foreground">
        {label} not shared
      </div>
    );
  }

  return (
    <Button asChild variant="outline" className="justify-start">
      <a href={href} target="_blank" rel="noreferrer" className="flex items-center gap-2">
        <ExternalLink className="h-4 w-4" />
        {label}
      </a>
    </Button>
  );
};

export default PublicProfilePage;
