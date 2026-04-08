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
import { Switch } from '@/components/ui/switch';
import { Share2, Facebook, Twitter, Linkedin, Github } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { profileService } from '@/services/profileService';
import { FileText } from 'lucide-react';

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
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [personalSaving, setPersonalSaving] = useState(false);
  const [socialSaving, setSocialSaving] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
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
  const [settingsForm, setSettingsForm] = useState({
    public_profile_enabled: false,
    show_certificates_public: false,
    show_enrollments_public: false,
    show_courses_public: false,
    show_social_links_public: true,
    show_cv_public: false,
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

    setSettingsForm({
      public_profile_enabled: Boolean(user?.public_profile_enabled),
      show_certificates_public: Boolean(user?.show_certificates_public),
      show_enrollments_public: Boolean(user?.show_enrollments_public),
      show_courses_public: Boolean(user?.show_courses_public),
      show_social_links_public: user?.show_social_links_public ?? true,
      show_cv_public: Boolean(user?.show_cv_public),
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

  const handleSettingsSave = async () => {
    setSettingsSaving(true);
    try {
      await profileService.updateProfile({
        ...settingsForm,
        cv_file: cvFile,
      });

      setCvFile(null);
      await refreshProfile();
      toast({ title: 'Success', description: 'Public profile settings updated.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to update profile visibility.', variant: 'destructive' });
    } finally {
      setSettingsSaving(false);
    }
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
                <p className="text-muted-foreground mt-2">Manage your account information</p>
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
                    <div className="space-y-2">
                      <Label htmlFor="roles">Role</Label>
                      <Input
                        id="roles"
                        value={user?.roles?.map((role) => role.name).join(', ') || 'Student'}
                        disabled
                      />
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

              <Card>
                <CardHeader>
                  <CardTitle>Public Profile Settings</CardTitle>
                  <CardDescription>Control what other users can see when they visit your public profile.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <SettingSwitch
                      label="Enable public profile"
                      description="Allow your profile to be viewed publicly from names and links."
                      checked={settingsForm.public_profile_enabled}
                      onCheckedChange={(checked) => setSettingsForm((previous) => ({ ...previous, public_profile_enabled: checked }))}
                    />
                    <SettingSwitch
                      label="Show social links"
                      description="Display your social media links publicly."
                      checked={settingsForm.show_social_links_public}
                      onCheckedChange={(checked) => setSettingsForm((previous) => ({ ...previous, show_social_links_public: checked }))}
                    />
                    <SettingSwitch
                      label="Show certificates"
                      description="Display earned certificates on your public profile."
                      checked={settingsForm.show_certificates_public}
                      onCheckedChange={(checked) => setSettingsForm((previous) => ({ ...previous, show_certificates_public: checked }))}
                    />
                    <SettingSwitch
                      label="Show enrollments"
                      description="Display current enrollments on your public profile."
                      checked={settingsForm.show_enrollments_public}
                      onCheckedChange={(checked) => setSettingsForm((previous) => ({ ...previous, show_enrollments_public: checked }))}
                    />
                    <SettingSwitch
                      label="Show instructor courses"
                      description="Display published courses if you are an instructor."
                      checked={settingsForm.show_courses_public}
                      onCheckedChange={(checked) => setSettingsForm((previous) => ({ ...previous, show_courses_public: checked }))}
                    />
                    <SettingSwitch
                      label="Show CV"
                      description="Make your uploaded CV visible to the public."
                      checked={settingsForm.show_cv_public}
                      onCheckedChange={(checked) => setSettingsForm((previous) => ({ ...previous, show_cv_public: checked }))}
                    />
                  </div>

                  <div className="space-y-2 rounded-2xl border bg-muted/20 p-4">
                    <Label htmlFor="cv-file" className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      CV Upload
                    </Label>
                    <Input
                      id="cv-file"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(event) => setCvFile(event.target.files?.[0] || null)}
                    />
                    <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                      <span>{cvFile ? cvFile.name : user?.cv_file_url ? 'Existing CV uploaded' : 'No CV uploaded yet'}</span>
                      {user?.cv_file_url && (
                        <a href={user.cv_file_url} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                          View current CV
                        </a>
                      )}
                    </div>
                  </div>

                  <Button onClick={handleSettingsSave} disabled={settingsSaving}>
                    {settingsSaving ? 'Saving...' : 'Save Public Profile Settings'}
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

const SettingSwitch = ({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) => (
  <div className="flex items-start justify-between gap-4 rounded-2xl border bg-background/80 p-4">
    <div className="space-y-1">
      <p className="font-medium">{label}</p>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    <Switch checked={checked} onCheckedChange={onCheckedChange} />
  </div>
);
