import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { CourseCard } from '@/components/CourseCard';
import { useLanguage } from '@/contexts/LanguageContext';
import { favoriteService } from '@/services/favoriteService';
import { Course } from '@/types/course';
import { SidebarPageSkeleton } from '@/components/loading/PageSkeletons';

const Favorites = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const [favoriteCourses, setFavoriteCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const favorites = await favoriteService.getFavorites();
        setFavoriteCourses(favorites);
      } catch (error) {
        console.error("Failed to fetch favorites", error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchCourses();
    }
  }, [isAuthenticated]);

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
              <div className="max-w-6xl mx-auto">
                <SidebarPageSkeleton titleWidth="w-48" subtitleWidth="w-64" />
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
                <h1 className="text-3xl font-bold">{t('favorites')}</h1>
                <p className="text-muted-foreground mt-2">Your favorite courses</p>
              </div>

              {favoriteCourses.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Heart className="h-16 w-16 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No favorite courses yet</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {favoriteCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      onFavoriteChange={(courseId, isFavorite) => {
                        if (!isFavorite) {
                          setFavoriteCourses((previous) => previous.filter((item) => item.id !== courseId));
                        }
                      }}
                    />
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

export default Favorites;
