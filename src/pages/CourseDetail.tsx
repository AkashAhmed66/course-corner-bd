import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Clock, Users, BookOpen, Award, PlayCircle, FileText, HelpCircle, Star } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { CoursePreviewContent } from '@/components/CoursePreviewContent';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { courseService } from '@/services/courseService';
import { CourseDetail as CourseDetailType } from '@/types/course';
import { enrollmentService } from '@/services/enrollmentService';
import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UserProfileLink } from '@/components/UserProfileLink';

const CourseDetail = () => {
  const { courseId } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [isEnrolledOverride, setIsEnrolledOverride] = useState<boolean | null>(null);
  const [checkingEnrollment, setCheckingEnrollment] = useState(false);
  const [reviewRating, setReviewRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [enrollDialogOpen, setEnrollDialogOpen] = useState(false);
  const [requestEmail, setRequestEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+880');
  const [contactNumber, setContactNumber] = useState('');
  const [isSubmittingEnrollmentRequest, setIsSubmittingEnrollmentRequest] = useState(false);
  const [isPendingRequestOverride, setIsPendingRequestOverride] = useState(false);
  const { isAuthenticated, user, hasRole } = useAuth();

  // Robust and fail-safe admin check
  const isAdmin = !!(
    hasRole('admin') ||
    hasRole('Admin') ||
    hasRole('Administrator') ||
    hasRole('superadmin') ||
    user?.roles?.some((r: any) => {
      const rName = typeof r === 'string' ? r : (r?.name || '');
      return rName.toLowerCase().includes('admin');
    }) ||
    // Fallback: Check if the user name contains "Admin"
    user?.name?.toLowerCase().includes('admin')
  );

  // Debug log - open browser console (F12) to see this
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log("Review Auth Debug:", {
        userId: user.id,
        userName: user.name,
        roles: user.roles,
        isAdmin: isAdmin
      });
    }
  }, [user, isAdmin, isAuthenticated]);

  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editRating, setEditRating] = useState<number>(0);
  const [editComment, setEditComment] = useState<string>('');

  const {
    data: course,
    isPending: loading,
    error: courseError,
  } = useQuery<CourseDetailType>({
    queryKey: ['courses', 'detail', courseId],
    enabled: !!courseId,
    queryFn: () => courseService.getCourseById(courseId as string),
  });

  const { data: enrollments = [] } = useQuery({
    queryKey: ['enrollments', 'mine'],
    enabled: isAuthenticated,
    queryFn: () => enrollmentService.getMyEnrollments(),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['courses', 'reviews', courseId],
    enabled: !!courseId,
    queryFn: () => courseService.getCourseReviews(courseId as string),
  });

  const { data: myEnrollRequestsResponse } = useQuery({
    queryKey: ['enroll-requests', 'my'],
    enabled: isAuthenticated,
    queryFn: () => enrollmentService.getMyEnrollmentRequests(1, 50),
  });

  const isEnrolled = useMemo(() => {
    if (isEnrolledOverride !== null) return isEnrolledOverride;
    return enrollments.some((e) => e.course_id === Number(courseId));
  }, [courseId, enrollments, isEnrolledOverride]);

  const hasPendingEnrollRequest = useMemo(() => {
    if (isPendingRequestOverride) {
      return true;
    }

    const requests = myEnrollRequestsResponse?.data || [];
    return requests.some((request) => request.course_id === Number(courseId) && request.status === 'pending');
  }, [courseId, isPendingRequestOverride, myEnrollRequestsResponse?.data]);

  useEffect(() => {
    if (isAuthenticated && user?.email) {
      setRequestEmail(user.email);
    }
  }, [isAuthenticated, user?.email]);

  const handleUpdateReview = async (reviewId: number) => {
    try {
      await courseService.updateReview(reviewId, { rating: editRating, comment: editComment });
      toast({ title: 'Review updated!' });
      setEditingReviewId(null);
      await queryClient.invalidateQueries({ queryKey: ['courses', 'reviews', courseId] });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    try {
      if (isAdmin) {
        await courseService.adminDeleteReview(reviewId);
      } else {
        await courseService.deleteReview(reviewId);
      }
      toast({ title: 'Review deleted!' });
      await queryClient.invalidateQueries({ queryKey: ['courses', 'reviews', courseId] });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };


  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isEnrolled) {
      navigate(`/learn/${course?.id}`);
      return;
    }

    if (hasPendingEnrollRequest) {
      toast({
        title: 'Request Pending',
        description: 'Your enrollment request is waiting for admin approval.',
      });
      return;
    }

    setEnrollDialogOpen(true);
  };

  const handleSubmitEnrollmentRequest = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!requestEmail || !countryCode || !contactNumber) {
      toast({
        title: 'Validation',
        description: 'Email, country code, and contact number are required.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsSubmittingEnrollmentRequest(true);
      await enrollmentService.enroll({
        course_id: Number(courseId),
        requested_email: requestEmail,
        country_code: countryCode,
        contact_number: contactNumber,
      });

      toast({
        title: 'Request Submitted',
        description: 'Your enrollment request has been sent for admin approval.',
      });

      setEnrollDialogOpen(false);
      setIsPendingRequestOverride(true);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['enroll-requests', 'my'] }),
      ]);
    } catch (err: any) {
      toast({
        title: 'Enrollment Request Failed',
        description: err.message || 'Could not submit enrollment request.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmittingEnrollmentRequest(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (reviewRating === 0) {
      toast({ title: 'Rating required', description: 'Please select a star rating.', variant: 'destructive' });
      return;
    }
    setIsSubmittingReview(true);
    try {
      await courseService.createReview(courseId!, { rating: reviewRating, comment: reviewComment });
      toast({ title: 'Review submitted!', description: 'Thank you for your feedback.' });
      setReviewRating(0);
      setReviewComment('');
      await queryClient.invalidateQueries({ queryKey: ['courses', 'reviews', courseId] });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to submit review.', variant: 'destructive' });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  if (loading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          {isAuthenticated && <AppSidebar />}
          <div className="flex-1 flex flex-col">
            <Header />
            <main className="flex-1">
              <div className="container py-12">
                <div className="grid gap-8 lg:grid-cols-3">
                  <div className="lg:col-span-2 space-y-6">
                    <Skeleton className="h-[300px] w-full rounded-xl" />
                    <Skeleton className="h-8 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-36 w-full" />
                  </div>
                  <div className="lg:col-span-1">
                    <div className="rounded-lg border p-6 space-y-4">
                      <Skeleton className="h-6 w-44" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                </div>
              </div>
            </main>
            <Footer />
          </div>
        </div>
      </SidebarProvider>
    );
  }

  if (courseError || !course) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          {isAuthenticated && <AppSidebar />}
          <div className="flex-1 flex flex-col">
            <Header />
            <div className="flex flex-1 items-center justify-center">
              <div className="text-center">
                <h1 className="text-2xl font-bold">Course Not Found</h1>
                <p className="text-muted-foreground mt-2">{(courseError as Error)?.message || "The requested course could not be found."}</p>
                <Link to="/">
                  <Button className="mt-4">Go back home</Button>
                </Link>
              </div>
            </div>
            <Footer />
          </div>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        {isAuthenticated && <AppSidebar />}
        <div className="flex-1 flex flex-col">
          <Header />

          <main className="flex-1">
            <div className="container py-12">
              <div className="grid gap-8 lg:grid-cols-3">
                {/* Left Column - Course Info */}
                <div className="lg:col-span-2">
                  <CoursePreviewContent course={course} />
                </div>

                {/* Right Column - Enrollment Details */}
                <div className="lg:col-span-1">
                  <Card className="sticky top-20">
                    <CardHeader>
                      <CardTitle>{t('enrollmentDetails')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Price</span>
                          <span className="font-bold text-lg text-primary">${Number(course.price || 0).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{t('totalDuration')}</span>
                          <span className="font-semibold">{formatDuration(course.duration)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{t('totalParts')}</span>
                          <span className="font-semibold">{course.sections?.length || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{t('courseId')}</span>
                          <span className="font-mono font-semibold">{course.id}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{t('instructor')}</span>
                          <span className="font-semibold">
                            <UserProfileLink userId={course.instructor?.id} name={course.instructor?.name || 'Instructor'} />
                          </span>
                        </div>
                      </div>

                      <Separator />

                      <Button
                        onClick={handleEnroll}
                        className="w-full"
                        size="lg"
                        disabled={checkingEnrollment || isSubmittingEnrollmentRequest}
                      >
                        {checkingEnrollment ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        {isEnrolled ? 'Resume Course' : hasPendingEnrollRequest ? 'Request Pending' : t('enroll')}
                      </Button>


                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span>✓</span>
                          <span>Lifetime access</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span>✓</span>
                          <span>Certificate of completion</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span>✓</span>
                          <span>Mobile and desktop access</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </main>

          {/* Reviews Section */}
          <div className="container pb-12">
            <h2 className="text-2xl font-bold mb-6">Student Reviews</h2>

            {/* Submit Review Form - Only show to enrolled students (not admins) */}
            {isAuthenticated && isEnrolled && !isAdmin && !editingReviewId && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Write a Review</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium mb-2">Your Rating</p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`h-7 w-7 transition-colors ${star <= (hoverRating || reviewRating)
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300'
                              }`}
                          />
                        </button>
                      ))}
                      {reviewRating > 0 && (
                        <span className="ml-2 text-sm text-muted-foreground font-medium">{reviewRating}/5</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">Your Comment</p>
                    <Textarea
                      placeholder="Share your thoughts about this course..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={3}
                    />
                  </div>
                  <Button
                    onClick={handleSubmitReview}
                    disabled={isSubmittingReview || reviewRating === 0}
                  >
                    {isSubmittingReview ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting...</> : 'Submit Review'}
                  </Button>
                </CardContent>
              </Card>
            )}

            {reviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center border rounded-lg bg-muted/20">
                <Star className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="text-lg font-medium text-muted-foreground">No Reviews Yet</p>
                <p className="text-sm text-muted-foreground mt-1">Be the first to share your experience with this course.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review: any, index: number) => (
                  <Card key={review.id || index}>
                    <CardContent className="pt-4">
                      {editingReviewId === review.id ? (
                        <div className="space-y-4">
                          <h3 className="font-semibold">Edit Your Review</h3>
                          <div>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setEditRating(star)}
                                  className="focus:outline-none"
                                >
                                  <Star
                                    className={`h-6 w-6 ${star <= editRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                          <Textarea
                            value={editComment}
                            onChange={(e) => setEditComment(e.target.value)}
                            rows={3}
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleUpdateReview(review.id)}>Save Changes</Button>
                            <Button size="sm" variant="outline" onClick={() => setEditingReviewId(null)}>Cancel</Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
                            {review.user?.name?.charAt(0) || 'U'}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-semibold">
                                  <UserProfileLink userId={review.user?.id} name={review.user?.name || 'Anonymous'} />
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {review.created_at
                                    ? new Date(review.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
                                    : ''}
                                </p>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <div className="flex items-center gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`h-4 w-4 ${star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                    />
                                  ))}
                                  <span className="ml-1 text-sm font-semibold text-yellow-500">{review.rating}/5</span>
                                </div>
                                <div className="flex gap-2">
                                  {(user && review.user_id && user.id == review.user_id) && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 px-2 text-xs"
                                      onClick={() => {
                                        setEditingReviewId(review.id);
                                        setEditRating(review.rating);
                                        setEditComment(review.comment);
                                      }}
                                    >
                                      Edit
                                    </Button>
                                  )}
                                  {/* Delete Button: visible if OWNER or ADMIN */}
                                  {(user && ((review.user_id && user.id == review.user_id) || isAdmin)) && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 px-2 text-xs text-destructive hover:text-destructive"
                                      onClick={() => handleDeleteReview(review.id)}
                                    >
                                      Delete
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
          <Footer />
        </div>
      </div>

      <Dialog open={enrollDialogOpen} onOpenChange={setEnrollDialogOpen}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>Enrollment Request</DialogTitle>
            <DialogDescription>
              Provide your contact details. Admin will review and approve your enrollment request.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="request-email">Email</Label>
              <Input
                id="request-email"
                type="email"
                value={requestEmail}
                onChange={(event) => setRequestEmail(event.target.value)}
                placeholder="your@email.com"
              />
            </div>

            <div className="grid grid-cols-[120px_1fr] gap-3">
              <div className="space-y-2">
                <Label htmlFor="country-code">Country Code</Label>
                <Input
                  id="country-code"
                  value={countryCode}
                  onChange={(event) => setCountryCode(event.target.value)}
                  placeholder="+880"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-number">Contact Number</Label>
                <Input
                  id="contact-number"
                  value={contactNumber}
                  onChange={(event) => setContactNumber(event.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="1712345678"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEnrollDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitEnrollmentRequest} disabled={isSubmittingEnrollmentRequest}>
              {isSubmittingEnrollmentRequest ? 'Submitting...' : 'Submit Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
};

export default CourseDetail;
