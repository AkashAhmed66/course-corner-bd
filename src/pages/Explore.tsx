import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CourseCard } from '@/components/CourseCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { courseService } from '@/services/courseService';
import { Course, Category } from '@/types/course';
import { CourseGridSkeleton } from '@/components/loading/PageSkeletons';

const Explore = () => {
  const { isAuthenticated } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const courseResponse = await courseService.getAllCourses();
        setCourses(courseResponse.data);
        const categoryData = await courseService.getCategories();
        setCategories(categoryData);
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredCourses = courses.filter((course) => {
    const matchesCategory =
      selectedCategory === 'All' || course.category?.name === selectedCategory;
    const matchesSearch =
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categoryNames = ['All', ...new Set(
    categories.length > 0
      ? categories.map((c) => c.name)
      : courses.map((c) => c.category?.name).filter(Boolean) as string[]
  )];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        {isAuthenticated && <AppSidebar />}
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 w-full">
          {/* Page Hero */}
          <section className="bg-gradient-to-br from-[#1a2e44] to-[#426384] py-16 text-white text-center">
            <h1 className="text-4xl font-extrabold mb-3">Explore Courses</h1>
            <p className="text-gray-300 mb-8">Find the perfect course for your goals</p>
            {/* Search */}
            <div className="mx-auto flex max-w-xl gap-2 bg-white/10 rounded-2xl p-2 backdrop-blur-md">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                <Input
                  placeholder="Search courses..."
                  className="pl-10 bg-transparent border-none text-white placeholder:text-gray-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button className="rounded-xl bg-primary px-5 font-semibold">Search</Button>
            </div>
          </section>

          {/* Category Filter Chips */}
          <section className="container py-8">
            <div className="flex flex-wrap gap-2 mb-8">
              {categoryNames.map((cat) => (
                <button
                  key={cat as string}
                  onClick={() => setSelectedCategory(cat as string)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200
                    ${selectedCategory === cat
                      ? 'bg-[#426384] text-white border-[#426384]'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-[#426384] hover:text-[#426384]'
                    }`}
                >
                  {cat as string}
                </button>
              ))}
            </div>

            {/* Course Grid */}
            {loading ? (
              <CourseGridSkeleton count={6} />
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
                {filteredCourses.length === 0 && (
                  <div className="py-12 text-center text-muted-foreground">
                    No courses found for this category.
                  </div>
                )}
              </>
            )}
          </section>
          </main>
          <Footer />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Explore;