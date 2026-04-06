import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User, Award, BookOpen, Share2, Facebook, Twitter, Linkedin, Github } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { profileService } from '@/services/profileService';

const normalizeAvatarSrc = (src: string | null | undefined) => {
  if (!src) return null;
  return src.replace('/storage//storage/', '/storage/').replace('/storage/storage/', '/storage/');
};

const Profile = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, refreshProfile } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [personalSaving, setPersonalSaving] = useState(false);
  const [socialSaving, setSocialSaving] = useState(false);
  const [personalForm, setPersonalForm] = useState({
    name: '',
    phone: '',
    bio: '',
  });
  const [socialForm, setSocialForm] = useState({
    facebook_url: '',
    twitter_url: '',
    linkedin_url: '',
    github_url: '',
  });

  const avatarPreview = useMemo(() => {
    if (avatarFile) {
      return URL.createObjectURL(avatarFile);
    }

    return normalizeAvatarSrc(user?.avatar_url || user?.avatar);
  }, [avatarFile, user?.avatar_url, user?.avatar]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    setPersonalForm({
      name: user?.name || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
    });

    setSocialForm({
      facebook_url: user?.facebook_url || '',
      twitter_url: user?.twitter_url || '',
      linkedin_url: user?.linkedin_url || '',
      github_url: user?.github_url || '',
    });
  }, [user]);

  useEffect(() => {
    return () => {
      if (avatarFile) {
        URL.revokeObjectURL(avatarPreview || '');
      }
    };
  }, [avatarFile, avatarPreview]);

  const handlePersonalSave = async () => {
    if (!personalForm.name.trim()) {
      toast({ title: 'Validation', description: 'Name is required', variant: 'destructive' });
      return;
    }

    setPersonalSaving(true);
    try {
      await profileService.updateProfile({
        name: personalForm.name.trim(),
        phone: personalForm.phone.trim(),
        bio: personalForm.bio,
        avatar: avatarFile,
      });

      setAvatarFile(null);
      await refreshProfile();
      toast({ title: 'Success', description: 'Profile information updated.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to update profile.', variant: 'destructive' });
    } finally {
      setPersonalSaving(false);
    }
  };

  const handleSocialSave = async () => {
    setSocialSaving(true);
    try {
      await profileService.updateProfile({
        facebook_url: socialForm.facebook_url.trim(),
        twitter_url: socialForm.twitter_url.trim(),
        linkedin_url: socialForm.linkedin_url.trim(),
        github_url: socialForm.github_url.trim(),
      });

      await refreshProfile();
      toast({ title: 'Success', description: 'Social links updated.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to update social links.', variant: 'destructive' });
    } finally {
      setSocialSaving(false);
    }
  };

  const stats = {
    coursesCompleted: 2,
    coursesInProgress: 4,
    certificatesEarned: 2,
    totalPoints: 850,
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="max-w-4xl mx-auto space-y-6">
              <div>
                <h1 className="text-3xl font-bold">{t('profile')}</h1>
                <p className="text-muted-foreground mt-2">Manage your profile and achievements</p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                  <CardDescription>Update your personal information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-6">
                    <Avatar className="h-24 w-24">
                      {avatarPreview && <AvatarImage src={avatarPreview} alt={user?.name || 'Avatar'} />}
                      <AvatarFallback className="text-2xl">
                        {user?.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => setAvatarFile(event.target.files?.[0] || null)}
                      />
                      <Button variant="outline" size="sm" onClick={() => avatarInputRef.current?.click()}>
                        Change Avatar
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={personalForm.name}
                        onChange={(event) => setPersonalForm((previous) => ({ ...previous, name: event.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={personalForm.phone}
                        onChange={(event) => setPersonalForm((previous) => ({ ...previous, phone: event.target.value }))}
                        placeholder="+880..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" value={user?.email || ''} disabled />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      placeholder="Tell us about yourself"
                      rows={4}
                      value={personalForm.bio}
                      onChange={(event) => setPersonalForm((previous) => ({ ...previous, bio: event.target.value }))}
                    />
                  </div>

                  <Button onClick={handlePersonalSave} disabled={personalSaving}>
                    {personalSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Statistics</CardTitle>
                  <CardDescription>Your learning achievements</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Award className="h-4 w-4" />
                        <span className="text-sm">Completed</span>
                      </div>
                      <p className="text-2xl font-bold">{stats.coursesCompleted}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <BookOpen className="h-4 w-4" />
                        <span className="text-sm">In Progress</span>
                      </div>
                      <p className="text-2xl font-bold">{stats.coursesInProgress}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Award className="h-4 w-4" />
                        <span className="text-sm">Certificates</span>
                      </div>
                      <p className="text-2xl font-bold">{stats.certificatesEarned}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="h-4 w-4" />
                        <span className="text-sm">Points</span>
                      </div>
                      <p className="text-2xl font-bold">{stats.totalPoints}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Share2 className="h-5 w-5" />
                    Social Media Links
                  </CardTitle>
                  <CardDescription>Share your achievements on social media</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="facebook" className="flex items-center gap-2">
                      <Facebook className="h-4 w-4" />
                      Facebook
                    </Label>
                    <Input
                      id="facebook"
                      placeholder="https://facebook.com/username"
                      value={socialForm.facebook_url}
                      onChange={(event) => setSocialForm((previous) => ({ ...previous, facebook_url: event.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitter" className="flex items-center gap-2">
                      <Twitter className="h-4 w-4" />
                      Twitter
                    </Label>
                    <Input
                      id="twitter"
                      placeholder="https://twitter.com/username"
                      value={socialForm.twitter_url}
                      onChange={(event) => setSocialForm((previous) => ({ ...previous, twitter_url: event.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin" className="flex items-center gap-2">
                      <Linkedin className="h-4 w-4" />
                      LinkedIn
                    </Label>
                    <Input
                      id="linkedin"
                      placeholder="https://linkedin.com/in/username"
                      value={socialForm.linkedin_url}
                      onChange={(event) => setSocialForm((previous) => ({ ...previous, linkedin_url: event.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="github" className="flex items-center gap-2">
                      <Github className="h-4 w-4" />
                      GitHub
                    </Label>
                    <Input
                      id="github"
                      placeholder="https://github.com/username"
                      value={socialForm.github_url}
                      onChange={(event) => setSocialForm((previous) => ({ ...previous, github_url: event.target.value }))}
                    />
                  </div>
                  <Button onClick={handleSocialSave} disabled={socialSaving}>
                    {socialSaving ? 'Saving...' : 'Save Social Links'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Profile;
