import type { ReactNode } from 'react';
import { CheckCircle2, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface AuthLayoutProps {
  title: string;
  description: string;
  imageTitle: string;
  imageDescription: string;
  imageSrc: string;
  isLoading?: boolean;
  loadingText?: string;
  children: ReactNode;
  footer: ReactNode;
}

const highlights = [
  {
    icon: ShieldCheck,
    title: 'Secure access',
    description: 'Keep your learning history, progress, and certificates in one place.',
  },
  {
    icon: Sparkles,
    title: 'Personalized experience',
    description: 'Discover lessons, favorites, and recommendations tailored to you.',
  },
  {
    icon: CheckCircle2,
    title: 'Ready to learn',
    description: 'Jump back into courses quickly with a polished, focused workspace.',
  },
];

const AuthLayout = ({
  title,
  description,
  imageTitle,
  imageDescription,
  imageSrc,
  isLoading = false,
  loadingText = 'Please wait...',
  children,
  footer,
}: AuthLayoutProps) => {
  return (
    <div className="min-h-screen w-full bg-[radial-gradient(circle_at_top_left,_hsl(var(--accent)/0.18),_transparent_34%),linear-gradient(135deg,_hsl(var(--background))_0%,_hsl(var(--muted))_100%)]">
      <div className="grid min-h-screen w-full gap-0 overflow-hidden md:grid-cols-[1.45fr_0.85fr]">
        <section className="relative min-h-[320px] overflow-hidden bg-slate-900 md:min-h-screen">
            <img src={imageSrc} alt={imageTitle} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(8,15,33,0.92)_0%,rgba(13,42,73,0.58)_48%,rgba(13,148,136,0.28)_100%)]" />
            <div className="relative flex h-full flex-col justify-between p-6 text-white sm:p-8 lg:p-10">
              <div className="max-w-lg space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/70">NBM Academy</p>
                <h1 className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">{imageTitle}</h1>
                <p className="max-w-xl text-sm leading-6 text-white/82 sm:text-base">{imageDescription}</p>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {highlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="rounded-2xl border border-white/12 bg-white/10 p-4 backdrop-blur-md">
                      <Icon className="h-5 w-5 text-amber-300" />
                      <h2 className="mt-3 text-sm font-semibold text-white">{item.title}</h2>
                      <p className="mt-1 text-xs leading-5 text-white/72">{item.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
        </section>

        <section className="relative flex min-h-screen items-center bg-background p-6 sm:p-8 lg:p-12">
          {isLoading && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 backdrop-blur-[2px]">
              <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 shadow-sm">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-sm font-medium">{loadingText}</span>
              </div>
            </div>
          )}
          <div className="mx-auto w-full max-w-md space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium uppercase tracking-[0.28em] text-primary/80">{title}</p>
              <h2 className="text-3xl font-semibold tracking-tight text-foreground">{description}</h2>
            </div>
            <Card className="border-border/60 bg-card/90 shadow-none">
              <div className="p-6 sm:p-7">{children}</div>
            </Card>
            <div className="text-sm text-muted-foreground">{footer}</div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AuthLayout;
