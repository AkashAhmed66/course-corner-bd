import { useEffect, useState } from 'react';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import {
    instructorApplicationService,
    InstructorApplication,
} from '@/services/instructorApplicationService';

const statusColor: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};

const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'approved') return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (status === 'rejected') return <XCircle className="h-4 w-4 text-red-500" />;
    return <Clock className="h-4 w-4 text-yellow-500" />;
};

export const InstructorApplications = () => {
    const [applications, setApplications] = useState<InstructorApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const fetchApplications = async () => {
        setLoading(true);
        try {
            const data = await instructorApplicationService.getAllApplications();
            setApplications(data);
        } catch (err: any) {
            toast.error(err?.message || 'Failed to load applications.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleStatusChange = async (id: number, status: 'approved' | 'rejected') => {
        setUpdatingId(id);
        try {
            await instructorApplicationService.updateStatus(id, status);
            toast.success(`Application ${status} successfully.`);
            setApplications((prev) =>
                prev.map((app) => (app.id === id ? { ...app, status } : app))
            );
        } catch (err: any) {
            toast.error(err?.message || 'Failed to update status.');
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <SidebarProvider>
            <div className="flex min-h-screen w-full">
                <AppSidebar />
                <div className="flex flex-1 flex-col">
                    <Header />
                    <main className="flex-1 p-6">
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold text-[#426384]">Instructor Applications</h1>
                            <p className="text-muted-foreground text-sm mt-1">
                                Review and manage teaching applications submitted via the public form.
                            </p>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-20">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : applications.length === 0 ? (
                            <div className="text-center py-20 text-muted-foreground">
                                No applications submitted yet.
                            </div>
                        ) : (
                            <div className="overflow-x-auto rounded-2xl border shadow-sm bg-white">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 border-b">
                                        <tr>
                                            <th className="text-left px-5 py-3 font-semibold text-gray-600">#</th>
                                            <th className="text-left px-5 py-3 font-semibold text-gray-600">Name</th>
                                            <th className="text-left px-5 py-3 font-semibold text-gray-600">Email</th>
                                            <th className="text-left px-5 py-3 font-semibold text-gray-600">Phone</th>
                                            <th className="text-left px-5 py-3 font-semibold text-gray-600">Expertise</th>
                                            <th className="text-left px-5 py-3 font-semibold text-gray-600">CV</th>
                                            <th className="text-left px-5 py-3 font-semibold text-gray-600">Status</th>
                                            <th className="text-left px-5 py-3 font-semibold text-gray-600">Date</th>
                                            <th className="text-left px-5 py-3 font-semibold text-gray-600">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {applications.map((app, idx) => (
                                            <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-5 py-4 text-gray-500">{idx + 1}</td>
                                                <td className="px-5 py-4 font-medium">{app.name}</td>
                                                <td className="px-5 py-4 text-gray-600">{app.email}</td>
                                                <td className="px-5 py-4 text-gray-600">{app.phone || '—'}</td>
                                                <td className="px-5 py-4 text-gray-600">{app.expertise}</td>
                                                <td className="px-5 py-4">
                                                    {app.cv_file_url ? (
                                                        <a
                                                            href={app.cv_file_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center gap-1 text-[#426384] hover:underline"
                                                        >
                                                            <FileText className="h-4 w-4" />
                                                            View CV
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-400">—</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusColor[app.status]}`}
                                                    >
                                                        <StatusIcon status={app.status} />
                                                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-gray-500">
                                                    {new Date(app.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-5 py-4">
                                                    {app.status === 'pending' ? (
                                                        <div className="flex gap-2">
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="border-green-500 text-green-600 hover:bg-green-50"
                                                                disabled={updatingId === app.id}
                                                                onClick={() => handleStatusChange(app.id, 'approved')}
                                                            >
                                                                {updatingId === app.id ? (
                                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                                ) : (
                                                                    'Approve'
                                                                )}
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="border-red-400 text-red-500 hover:bg-red-50"
                                                                disabled={updatingId === app.id}
                                                                onClick={() => handleStatusChange(app.id, 'rejected')}
                                                            >
                                                                Reject
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400 text-xs">No action</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
};

export default InstructorApplications;
