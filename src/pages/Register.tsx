import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/components/AuthLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';

const Register = () => {
  const { t } = useLanguage();
  const { register } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);

    const result = await register(name, email, password);

    if (result.success) {
      toast({
        title: 'Registration Successful',
        description: 'You are now signed in.',
      });
      navigate('/dashboard');
    } else {
      toast({
        title: 'Registration Failed',
        description: result.error || 'Please check your information.',
        variant: 'destructive',
      });
    }

    setIsSubmitting(false);
  };

  return (
    <AuthLayout
      title="Create your account"
      description="Join NBM Academy and start learning today"
      imageTitle="Build your future skill set"
      imageDescription="Create an account to save courses, complete lessons, earn certificates, and keep everything organized as you grow."
      imageSrc="/images/home_hero.jpg"
      isLoading={isSubmitting}
      loadingText="Creating account..."
      footer={
        <p className="text-center">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            {t('login')}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Start learning now</p>
            <p className="text-base font-semibold text-foreground">Create a learner profile</p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait...' : t('register')}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default Register;
