import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CourseCard } from '@/components/CourseCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { courseService } from '@/services/courseService';
import { Course, Category } from '@/types/course';
import { Loader2 } from 'lucide-react';

const Index = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');

  // State for API data
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch courses
        const courseResponse = await courseService.getAllCourses();
        setCourses(courseResponse.data);

        // Fetch categories (or derive them if API fails/is inconsistent)
        // Since we are not sure if /categories exists or works as expected, 
        // we can also extract from courses if needed, but let's try service.
        const categoryData = await courseService.getCategories();
        setCategories(categoryData);
      } catch (err: any) {
        console.error("Failed to fetch data", err);
        setError("Failed to load courses. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter courses client-side for now
  const filteredCourses = courses.filter((course) => {
    const matchesCategory =
      selectedCategory === 'All Categories' || course.category?.name === selectedCategory;
    const matchesSearch =
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Extract unique category names for the dropdown
  // Use API categories if available, else derive from courses + "All Categories"
  const categoryNames = ['All Categories', ...new Set(
    categories.length > 0
      ? categories.map(c => c.name)
      : courses.map(c => c.category?.name).filter(Boolean)
  )];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen flex-col w-full">
        <Header />
        <main className="flex-1 w-full">
          {/* Hero Section */}
          <section
            className="relative border-b bg-cover bg-center bg-no-repeat py-32 md:py-40"
            style={{
              backgroundImage: `url('/images/home_hero.jpg')`,
            }}
          >
            {/* Overlay for readability and cinematic depth */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/40" />

            <div className="relative container mx-auto text-center px-6">
              {/* Title */}
              <h1
                className="mb-6 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent 
                        text-3xl font-extrabold tracking-tight drop-shadow-2xl md:text-4xl lg:text-5xl"
              >
                {t('welcomeTitle')}
              </h1>

              {/* Subtitle */}
              <p
                className="mx-auto mb-10 max-w-3xl text-base md:text-lg text-gray-200 font-medium 
                        leading-relaxed drop-shadow-md tracking-wide"
              >
                {t('welcomeSubtitle')}
              </p>

              {/* Search Bar */}
              <div
                className="mx-auto flex max-w-2xl gap-3 rounded-2xl bg-white/10 p-2 backdrop-blur-md 
                        shadow-lg hover:shadow-2xl transition-all duration-300"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-300" />
                  <Input
                    placeholder={t('searchPlaceholder')}
                    className="pl-12 bg-transparent border-none text-white placeholder:text-gray-400 
                            focus:ring-0 focus:outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button
                  className="rounded-xl bg-primary px-6 font-semibold text-white shadow-md 
                          hover:bg-primary/90 hover:shadow-lg transition-all duration-200"
                >
                  Search
                </Button>
              </div>
            </div>
          </section>

          {/* Courses Section */}
          <section className="container py-12">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Explore Courses</h2>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder={t('allCategories')} />
                </SelectTrigger>
                <SelectContent>
                  {categoryNames.map((category) => (
                    <SelectItem key={category as string} value={category as string}>
                      {category as string}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : error ? (
              <div className="text-center py-12 text-red-500">
                <p>{error}</p>
              </div>
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>

                {filteredCourses.length === 0 && (
                  <div className="py-12 text-center">
                    <p className="text-muted-foreground">No courses found matching your criteria.</p>
                  </div>
                )}
              </>
            )}
          </section>
        </main>

        <Footer />
      </div>
    </SidebarProvider>
  );
};

export default Index;
