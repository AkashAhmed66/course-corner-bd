import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BarChart3, ArrowLeft, UserPlus, Check, ChevronsUpDown } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { instructorCourseService, CourseAnalyticsResponse } from '@/services/instructorService';
import { userService } from '@/services/managementService';
import { Course } from '@/types/course';
import { cn } from '@/lib/utils';
import { UserProfileLink } from '@/components/UserProfileLink';

type EnrollUser = {
  id: number;
  name: string;
  email: string;
};

const CourseAnalytics = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated, hasPermission } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const canViewAnalytics = hasPermission('view course analytics');
  const canEnrollUsers = hasPermission('admin enroll users');

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [userPickerOpen, setUserPickerOpen] = useState(false);
  const [userSearch, setUserSearch] = useState('');

  const { data: analytics, isPending: loading } = useQuery<CourseAnalyticsResponse>({
    queryKey: ['admin', 'course-analytics', courseId],
    enabled: isAuthenticated && !!courseId && canViewAnalytics,
    queryFn: () => instructorCourseService.getCourseAnalytics(Number(courseId)),
  });

  const { data: usersData } = useQuery({
    queryKey: ['users', 'all', 'enroll'],
    enabled: enrollOpen && canEnrollUsers,
    queryFn: () => userService.getAll(1, 500),
  });

  const users = useMemo<EnrollUser[]>(() => usersData?.data || [], [usersData?.data]);
  const selectedUser = useMemo(
    () => users.find((user) => String(user.id) === selectedUserId),
    [users, selectedUserId],
  );

  const displayedUsers = useMemo(() => {
    const normalizedSearch = userSearch.trim().toLowerCase();

    if (!normalizedSearch) {
      return users.slice(0, 10);
    }

    const rankedUsers = users
      .map((user) => {
        const name = (user.name || '').toLowerCase();
        const email = (user.email || '').toLowerCase();
        let score = 0;

        if (name.startsWith(normalizedSearch)) score += 100;
        if (email.startsWith(normalizedSearch)) score += 90;
        if (name.includes(normalizedSearch)) score += 70;
        if (email.includes(normalizedSearch)) score += 60;

        const terms = normalizedSearch.split(/\s+/).filter(Boolean);
        if (terms.length > 1) {
          const matchedTerms = terms.reduce((total, term) => {
            if (name.includes(term) || email.includes(term)) {
              return total + 1;
            }
            return total;
          }, 0);

          if (matchedTerms === terms.length) {
            score += 25;
          } else {
            score += matchedTerms * 8;
          }
        }

        return { user, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((item) => item.user);

    return rankedUsers;
  }, [users, userSearch]);
  const course: Course | undefined = analytics?.course;

  useEffect(() => {
    if (searchParams.get('enroll') === '1' && canEnrollUsers && course) {
      setEnrollOpen(true);
    }
  }, [searchParams, canEnrollUsers, course]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (!canViewAnalytics) {
    return <Navigate to="/dashboard" />;
  }

  const handleEnroll = async () => {
    if (!course || !selectedUserId) {
      toast({ title: 'Validation', description: 'Please select a user.', variant: 'destructive' });
      return;
    }

    setEnrollLoading(true);
    try {
      await instructorCourseService.adminEnrollUser({
        user_id: Number(selectedUserId),
        course_id: course.id,
      });

      toast({ title: 'Success', description: 'User enrolled successfully.' });
      setEnrollOpen(false);
      setSelectedUserId('');
      setUserSearch('');
      setUserPickerOpen(false);
      setSearchParams({}, { replace: true });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'course-analytics', course.id.toString()] });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to enroll user', variant: 'destructive' });
    } finally {
      setEnrollLoading(false);
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="space-y-2">
                  <Button variant="ghost" className="px-0" onClick={() => navigate('/instructor/courses')}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to My Courses
                  </Button>
                  <div>
                    <h1 className="text-3xl font-bold flex items-center gap-2">
                      <BarChart3 className="h-8 w-8 text-primary" />
                      Course Details
                    </h1>
                    <p className="text-muted-foreground mt-2">Analytics, reviews, enrolled users and manual enrollment</p>
                  </div>
                </div>
                {canEnrollUsers && course && (
                  <Button onClick={() => setEnrollOpen(true)}>
                    <UserPlus className="mr-2 h-4 w-4" /> Enroll User
                  </Button>
                )}
              </div>

              {loading ? (
                <p className="text-muted-foreground">Loading course details...</p>
              ) : !analytics || !course ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">Course analytics not available.</CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between gap-3 flex-wrap">
                        <span>{course.title}</span>
                        <Badge variant="outline">{course.status}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-4">
                      <Metric label="Sales" value={analytics.analytics.total_sales} />
                      <Metric label="Revenue" value={`$${Number(analytics.analytics.total_revenue).toFixed(2)}`} />
                      <Metric label="Reviews" value={analytics.analytics.total_reviews} />
                      <Metric label="Avg Rating" value={Number(analytics.analytics.average_rating || 0).toFixed(2)} />
                    </CardContent>
                  </Card>

                  <div className="grid gap-6 xl:grid-cols-2">
                    <Card>
                      <CardHeader><CardTitle>Enrolled Users</CardTitle></CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Progress</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {analytics.enrolled_users.map((item) => (
                                <TableRow key={item.enrollment_id}>
                                  <TableCell className="font-medium">
                                    <UserProfileLink userId={item.user?.id} name={item.user?.name || 'N/A'} />
                                  </TableCell>
                                  <TableCell>{item.user?.email || 'N/A'}</TableCell>
                                  <TableCell>{item.progress}%</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader><CardTitle>Reviews</CardTitle></CardHeader>
                      <CardContent className="space-y-3">
                        {analytics.reviews.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No reviews yet.</p>
                        ) : analytics.reviews.map((review) => (
                          <div key={review.id} className="rounded-md border p-3 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium">
                                <UserProfileLink userId={review.user?.id} name={review.user?.name || 'Anonymous'} />
                              </p>
                              <Badge variant="secondary">{review.rating}/5</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{review.user?.email || 'N/A'}</p>
                            <p className="text-sm">{review.comment || 'No comment'}</p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

        <Dialog open={enrollOpen} onOpenChange={(open) => {
          setEnrollOpen(open);
          if (!open) {
            setUserSearch('');
            setUserPickerOpen(false);
            setSearchParams({}, { replace: true });
          }
        }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enroll User</DialogTitle>
            <DialogDescription>Manually enroll a user into this course.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Popover open={userPickerOpen} onOpenChange={setUserPickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  aria-expanded={userPickerOpen}
                  className="w-full justify-between font-normal"
                >
                  {selectedUser ? `${selectedUser.name} (${selectedUser.email})` : 'Select a user'}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                <Command shouldFilter={false}>
                  <CommandInput
                    placeholder="Search by name or email"
                    value={userSearch}
                    onValueChange={setUserSearch}
                  />
                  <CommandList>
                    <CommandEmpty>No matching users found.</CommandEmpty>
                    <CommandGroup>
                      {displayedUsers.map((user) => {
                        const value = String(user.id);
                        return (
                          <CommandItem
                            key={user.id}
                            value={`${user.name} ${user.email}`}
                            onSelect={() => {
                              setSelectedUserId(value);
                              setUserPickerOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4',
                                selectedUserId === value ? 'opacity-100' : 'opacity-0',
                              )}
                            />
                            <span className="truncate">{user.name} ({user.email})</span>
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <p className="text-xs text-muted-foreground">
              {userSearch.trim() ? 'Showing top 10 relevant matches.' : 'Showing first 10 users. Type to search by name or email.'}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEnrollOpen(false)}>Cancel</Button>
            <Button onClick={handleEnroll} disabled={enrollLoading}>
              {enrollLoading ? 'Enrolling...' : 'Enroll'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
};

const Metric = ({ label, value }: { label: string; value: string | number }) => (
  <div className="rounded-lg border bg-muted/20 p-4">
    <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
    <p className="mt-2 text-2xl font-bold">{value}</p>
  </div>
);

export default CourseAnalytics;