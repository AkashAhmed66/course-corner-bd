import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Navigate, Link } from 'react-router-dom';
import { Award, Download, ExternalLink } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Skeleton } from '@/components/ui/skeleton';
import { certificateService } from '@/services/certificateService';
import { Certificate } from '@/types/certificate';
import { useToast } from '@/hooks/use-toast';

const CertificatePage = () => {
  const { courseId } = useParams();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const handleDownload = async () => {
    if (!certificate) return;

    try {
      await certificateService.downloadCertificate(
        certificate.course_id,
        `${certificate.course.title}-certificate.pdf`
      );
    } catch (error) {
      toast({
        title: 'Download failed',
        description: (error as Error)?.message || 'Unable to download certificate.',
        variant: 'destructive',
      });
    }
  };

  const { data: certificate, isPending: loading } = useQuery<Certificate | null>({
    queryKey: ['certificate', courseId],
    enabled: isAuthenticated && !!courseId,
    queryFn: () => certificateService.getCertificateByCourseId(courseId as string),
  });

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    const loadPreview = async () => {
      if (!certificate || !isAuthenticated) {
        return;
      }

      setPreviewLoading(true);

      try {
        const blob = await certificateService.getCertificateBlob(certificate.course_id);
        if (!active) {
          return;
        }

        objectUrl = window.URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      } catch (error) {
        if (!active) {
          return;
        }

        setPreviewUrl(null);
        toast({
          title: 'Preview unavailable',
          description: (error as Error)?.message || 'Unable to load certificate preview.',
          variant: 'destructive',
        });
      } finally {
        if (active) {
          setPreviewLoading(false);
        }
      }
    };

    loadPreview();

    return () => {
      active = false;
      if (objectUrl) {
        window.URL.revokeObjectURL(objectUrl);
      }
    };
  }, [certificate, isAuthenticated, toast]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (loading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <main className="flex-1 bg-muted/50">
              <div className="container py-16">
                <div className="mx-auto max-w-4xl text-center space-y-8">
                  <Skeleton className="h-20 w-20 rounded-full mx-auto" />
                  <Skeleton className="h-10 w-72 mx-auto" />
                  <Skeleton className="h-6 w-96 mx-auto" />
                  <Card className="overflow-hidden border-2 border-primary/20 shadow-xl">
                    <CardContent className="p-12 space-y-5">
                      <Skeleton className="h-8 w-64 mx-auto" />
                      <Skeleton className="h-5 w-80 mx-auto" />
                      <Skeleton className="h-5 w-72 mx-auto" />
                      <Skeleton className="h-5 w-56 mx-auto" />
                    </CardContent>
                  </Card>
                </div>
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  if (!certificate) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <div className="flex-1 flex items-center justify-center flex-col gap-4">
              <Award className="h-16 w-16 text-muted-foreground" />
              <p className="text-xl font-semibold">Certificate not found yet</p>
              <p className="text-muted-foreground">Complete the course to generate your certificate.</p>
              <Link to="/dashboard">
                <Button>Return to Dashboard</Button>
              </Link>
            </div>
            <Footer />
          </div>
        </div>
      </SidebarProvider>
    );
  }

  const currentDate = certificate.issued_at
    ? new Date(certificate.issued_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />

          <main className="flex-1 bg-muted/50">
            <div className="container py-16">
              <div className="mx-auto max-w-4xl text-center">
                <div className="mb-8 flex justify-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary">
                    <Award className="h-10 w-10 text-white" />
                  </div>
                </div>

                <h1 className="mb-4 text-4xl font-bold">{t('congratulations')}</h1>
                <p className="mb-12 text-xl text-muted-foreground">
                  {t('completedCourse')}: <strong>{certificate.course.title}</strong>
                </p>

                <Card className="overflow-hidden border-2 border-primary/20 shadow-xl">
                  <CardContent className="p-0">
                    <div className="relative overflow-hidden rounded-2xl bg-black">
                      {previewLoading && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/70 text-white">
                          Loading certificate preview...
                        </div>
                      )}
                      <object
                        data={previewUrl || undefined}
                        type="application/pdf"
                        className="h-[82vh] min-h-[760px] w-full"
                      >
                        <embed
                          src={previewUrl || undefined}
                          type="application/pdf"
                          className="h-[82vh] min-h-[760px] w-full"
                        />
                      </object>
                      <div className="absolute right-4 top-4 flex gap-2">
                        <Button variant="secondary" className="shadow-lg" onClick={handleDownload}>
                          <Download className="mr-2 h-4 w-4" />
                          Download PDF
                        </Button>
                        {previewUrl && (
                          <Button asChild variant="outline" className="shadow-lg bg-background/90 backdrop-blur">
                            <a href={previewUrl} target="_blank" rel="noreferrer">
                              <ExternalLink className="mr-2 h-4 w-4" />
                              Open
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="mt-8 flex flex-wrap justify-center gap-4">
                  <Link to="/dashboard">
                    <Button size="lg" variant="outline">
                      Back to Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </main>

          <Footer />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default CertificatePage;
