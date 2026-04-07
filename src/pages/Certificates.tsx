import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Award, Download, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Skeleton } from '@/components/ui/skeleton';
import { certificateService } from '@/services/certificateService';
import { Certificate } from '@/types/certificate';
import { useToast } from '@/hooks/use-toast';

const Certificates = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const handleDownload = async (certificate: Certificate) => {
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

  const { data: certificates = [], isPending: loading } = useQuery<Certificate[]>({
    queryKey: ['certificates', 'me'],
    enabled: isAuthenticated,
    queryFn: () => certificateService.getMyCertificates(),
  });

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  if (loading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <main className="flex-1 p-6">
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="space-y-3">
                  <Skeleton className="h-8 w-52" />
                  <Skeleton className="h-4 w-80" />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </CardHeader>
                      <CardContent>
                        <div className="flex gap-2">
                          <Skeleton className="h-10 flex-1" />
                          <Skeleton className="h-10 w-10" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="max-w-6xl mx-auto space-y-6">
              <div>
                <h1 className="text-3xl font-bold">{t('certificates')}</h1>
                <p className="text-muted-foreground mt-2">View and download your earned certificates</p>
              </div>

              {certificates.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Award className="h-16 w-16 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No certificates earned yet</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {certificates.map((certificate) => (
                    <Card key={certificate.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Award className="h-5 w-5 text-primary" />
                          {certificate.course.title}
                        </CardTitle>
                        <CardDescription>
                          Issued on{' '}
                          {certificate.issued_at
                            ? new Date(certificate.issued_at).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })
                            : 'recently'}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => navigate(`/certificate/${certificate.course_id}`)}
                            className="flex-1"
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Certificate
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label="Download certificate"
                            onClick={() => handleDownload(certificate)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Certificates;
