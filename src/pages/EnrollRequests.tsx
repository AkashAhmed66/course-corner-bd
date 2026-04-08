import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList } from 'lucide-react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { TableSkeleton } from '@/components/loading/PageSkeletons';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { enrollmentService, EnrollmentRequestStatus } from '@/services/enrollmentService';

const statusLabelClass: Record<EnrollmentRequestStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-100 text-rose-800 border-rose-200',
};

export default function EnrollRequests() {
  const { isAuthenticated, hasPermission, hasRole } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const canViewRequests = hasPermission('view enroll requests') || hasRole('admin') || hasRole('superadmin');
  const canManageRequests = hasPermission('manage enroll requests') || hasRole('admin') || hasRole('superadmin');

  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState<'all' | EnrollmentRequestStatus>('pending');
  const [search, setSearch] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const { data: response, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'enroll-requests', page, perPage, statusFilter, search],
    enabled: isAuthenticated && canViewRequests,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    queryFn: () => enrollmentService.getAdminEnrollmentRequests({
      page,
      per_page: perPage,
      status: statusFilter,
      search: search.trim() || undefined,
    }),
  });

  const requests = response?.data || [];

  const handleReview = async (requestId: number, action: 'approve' | 'reject') => {
    setActionLoadingId(requestId);
    try {
      await enrollmentService.reviewEnrollmentRequest(requestId, { action });
      toast({
        title: action === 'approve' ? 'Approved' : 'Rejected',
        description: action === 'approve'
          ? 'Enrollment request approved and user enrolled.'
          : 'Enrollment request rejected.',
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'enroll-requests'] });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to update request.', variant: 'destructive' });
    } finally {
      setActionLoadingId(null);
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (!canViewRequests) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />

          <main className="p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex items-center gap-3">
                <ClipboardList className="h-8 w-8 text-primary" />
                <div>
                  <h1 className="text-3xl font-bold">Enroll Requests</h1>
                  <p className="text-muted-foreground">Review and process course enrollment requests.</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-auto"
                  onClick={() => refetch()}
                  disabled={isFetching}
                >
                  {isFetching ? 'Refreshing...' : 'Refresh'}
                </Button>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Filters</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-[200px_1fr]">
                  <Select
                    value={statusFilter}
                    onValueChange={(value) => {
                      setStatusFilter(value as 'all' | EnrollmentRequestStatus);
                      setPage(1);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>

                  <Input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by user, email, number, or course"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  {isPending ? (
                    <TableSkeleton rows={6} columns={7} />
                  ) : isError ? (
                    <p className="text-center py-10 text-destructive">
                      {(error as any)?.message || 'Failed to load enrollment requests.'}
                    </p>
                  ) : requests.length === 0 ? (
                    <p className="text-center py-10 text-muted-foreground">No enrollment requests found.</p>
                  ) : (
                    <div className="space-y-4">
                      <div className="overflow-x-auto">
                        <Table className="min-w-[1100px]">
                          <TableHeader>
                            <TableRow>
                              <TableHead>User</TableHead>
                              <TableHead>Course</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Contact</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Requested At</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {requests.map((request) => (
                              <TableRow key={request.id} className="align-top">
                                <TableCell>
                                  <p className="font-medium">{request.user?.name || 'N/A'}</p>
                                  <p className="text-xs text-muted-foreground">{request.user?.email || 'N/A'}</p>
                                </TableCell>
                                <TableCell className="font-medium">{request.course?.title || 'N/A'}</TableCell>
                                <TableCell>{request.requested_email}</TableCell>
                                <TableCell>{request.country_code} {request.contact_number}</TableCell>
                                <TableCell>
                                  <Badge variant="outline" className={statusLabelClass[request.status]}>
                                    {request.status}
                                  </Badge>
                                </TableCell>
                                <TableCell>{new Date(request.created_at).toLocaleString()}</TableCell>
                                <TableCell>
                                  <div className="flex items-center justify-end gap-2">
                                    {request.status === 'pending' && canManageRequests ? (
                                      <>
                                        <Button
                                          size="sm"
                                          className="bg-emerald-600 hover:bg-emerald-700"
                                          onClick={() => handleReview(request.id, 'approve')}
                                          disabled={actionLoadingId === request.id}
                                        >
                                          Approve
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="destructive"
                                          onClick={() => handleReview(request.id, 'reject')}
                                          disabled={actionLoadingId === request.id}
                                        >
                                          Reject
                                        </Button>
                                      </>
                                    ) : (
                                      <span className="text-xs text-muted-foreground">No actions</span>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                          Showing {response?.from || 0} to {response?.to || 0} of {response?.total || 0} requests
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                            disabled={(response?.current_page || 1) <= 1}
                          >
                            Previous
                          </Button>
                          <span className="text-sm">Page {response?.current_page || 1} of {response?.last_page || 1}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((prev) => prev + 1)}
                            disabled={(response?.current_page || 1) >= (response?.last_page || 1)}
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
