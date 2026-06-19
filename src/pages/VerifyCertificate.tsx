import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Calendar,
  GraduationCap,
  Loader2,
  Search,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';

import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { certificateService } from '@/services';
import { CertificateVerificationResult } from '@/types/certificate';

const formatDate = (value: string | null | undefined) => {
  if (!value) return 'recently';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'recently';
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const VerifyCertificate = () => {
  const { number } = useParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(number ?? '');
  const [result, setResult] = useState<CertificateVerificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const runVerify = async (value: string) => {
    setLoading(true);
    setSearched(true);
    const res = await certificateService.verifyCertificate(value);
    setResult(res);
    setLoading(false);
  };

  // Auto-verify when arriving via a QR-code link (/verify-certificate/:number)
  useEffect(() => {
    if (number) {
      setQuery(number);
      runVerify(number);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [number]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (trimmed !== number) {
      // Reflect the number in the URL so the result is shareable
      navigate(`/verify-certificate/${encodeURIComponent(trimmed)}`);
    } else {
      runVerify(trimmed);
    }
  };

  const verified = result?.valid && result.data;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen flex-col w-full">
        <Header />
        <main className="flex-1 w-full">
          {/* Hero */}
          <section className="bg-gradient-to-br from-[#1a2e44] to-[#426384] py-16 text-center text-white">
            <div className="mx-auto max-w-2xl px-4">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h1 className="mb-3 text-4xl font-extrabold">Verify a Certificate</h1>
              <p className="mb-8 text-gray-200">
                Enter a certificate number or scan its QR code to confirm it was genuinely issued by NBM Academy.
              </p>

              <form onSubmit={handleSubmit} className="mx-auto flex max-w-xl gap-2 rounded-2xl bg-white/10 p-2 backdrop-blur-md">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-300" />
                  <Input
                    placeholder="e.g. NBM-12-3-R5P3STNKFU"
                    className="border-none bg-transparent pl-10 text-white placeholder:text-gray-300 focus-visible:ring-0 focus-visible:ring-offset-0"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
                <Button type="submit" className="rounded-xl bg-primary px-6 font-semibold" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify'}
                </Button>
              </form>
            </div>
          </section>

          {/* Result */}
          <section className="container py-12">
            <div className="mx-auto max-w-2xl">
              {loading && (
                <Card>
                  <CardContent className="flex items-center justify-center gap-3 py-16 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Checking certificate…
                  </CardContent>
                </Card>
              )}

              {!loading && verified && result?.data && (
                <Card className="overflow-hidden border-emerald-200 shadow-lg">
                  <div className="flex items-center gap-3 bg-emerald-50 px-6 py-5 text-emerald-700">
                    <BadgeCheck className="h-8 w-8" />
                    <div>
                      <p className="text-lg font-semibold">Certificate Verified</p>
                      <p className="text-sm text-emerald-600/80">
                        This is an authentic certificate issued by NBM Academy.
                      </p>
                    </div>
                    <Badge className="ml-auto bg-emerald-600 hover:bg-emerald-600">Valid</Badge>
                  </div>
                  <CardContent className="space-y-5 p-6">
                    <DetailRow icon={User} label="Awarded to" value={result.data.recipient_name} emphasize />
                    <DetailRow icon={GraduationCap} label="Program" value={result.data.course_title} />
                    {result.data.instructor_name && (
                      <DetailRow icon={User} label="Instructor" value={result.data.instructor_name} />
                    )}
                    <DetailRow icon={Calendar} label="Issued on" value={formatDate(result.data.issued_at)} />
                    <DetailRow icon={Award} label="Certificate number" value={result.data.certificate_number} mono />
                  </CardContent>
                </Card>
              )}

              {!loading && searched && !verified && (
                <Card className="overflow-hidden border-destructive/30 shadow-lg">
                  <div className="flex items-center gap-3 bg-destructive/5 px-6 py-5 text-destructive">
                    <XCircle className="h-8 w-8" />
                    <div>
                      <p className="text-lg font-semibold">Not Verified</p>
                      <p className="text-sm text-destructive/80">
                        {result?.message || 'No certificate was found with this number.'}
                      </p>
                    </div>
                  </div>
                  <CardContent className="p-6 text-sm text-muted-foreground">
                    Double-check the certificate number and try again. It should look like{' '}
                    <span className="font-mono text-foreground">NBM-XX-X-XXXXXXXXXX</span>.
                  </CardContent>
                </Card>
              )}

              {!loading && !searched && (
                <Card>
                  <CardContent className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
                    <ShieldCheck className="h-10 w-10 text-muted-foreground/40" />
                    <p>Enter a certificate number above to check its authenticity.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </SidebarProvider>
  );
};

type DetailRowProps = {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  emphasize?: boolean;
  mono?: boolean;
};

const DetailRow = ({ icon: Icon, label, value, emphasize, mono }: DetailRowProps) => (
  <div className="flex items-start gap-4">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
      <Icon className="h-5 w-5" />
    </div>
    <div className="min-w-0">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p
        className={[
          'break-words',
          emphasize ? 'text-xl font-bold text-foreground' : 'font-medium text-foreground',
          mono ? 'font-mono text-sm' : '',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  </div>
);

export default VerifyCertificate;
