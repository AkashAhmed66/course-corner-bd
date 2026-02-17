import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { DataTable } from '@/components/DataTable';
import { DataFormDialog, FormField } from '@/components/DataFormDialog';
import { permissionService } from '@/services/managementService';
import { PermissionData, Column, DataTableAction } from '@/types/dataTable';
import { Edit, Trash2, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export function Permissions() {
  const { isAuthenticated } = useAuth();
  const [permissions, setPermissions] = useState<PermissionData[]>([]);
  const [columns, setColumns] = useState<Column[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPermission, setEditingPermission] = useState<PermissionData | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [permissionToDelete, setPermissionToDelete] = useState<PermissionData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const fetchPermissions = async (page = 1, perPageValue = perPage) => {
    setIsLoading(true);
    try {
      const response = await permissionService.getAll(page, perPageValue);
      setPermissions(response.data);
      setPagination(response.pagination);
      
      // Set columns from the response
      if (response.columns) {
        const displayColumns = response.columns.filter(
          (col) => !['guard_name', 'updated_at'].includes(col.key)
        );
        setColumns(displayColumns);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch permissions',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissions(currentPage, perPage);
  }, [currentPage, perPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePerPageChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const handleAdd = () => {
    setEditingPermission(null);
    setDialogOpen(true);
  };

  const handleEdit = (permission: PermissionData) => {
    setEditingPermission(permission);
    setDialogOpen(true);
  };

  const handleDeleteClick = (permission: PermissionData) => {
    setPermissionToDelete(permission);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!permissionToDelete) return;

    setIsSubmitting(true);
    try {
      await permissionService.delete(permissionToDelete.id);
      toast({
        title: 'Success',
        description: 'Permission deleted successfully',
      });
      fetchPermissions(currentPage, perPage);
      setDeleteDialogOpen(false);
      setPermissionToDelete(null);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete permission',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (data: Record<string, any>) => {
    setIsSubmitting(true);
    try {
      if (editingPermission) {
        await permissionService.update(editingPermission.id, data);
        toast({
          title: 'Success',
          description: 'Permission updated successfully',
        });
      } else {
        await permissionService.create(data);
        toast({
          title: 'Success',
          description: 'Permission created successfully',
        });
      }
      fetchPermissions(currentPage, perPage);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || `Failed to ${editingPermission ? 'update' : 'create'} permission`,
        variant: 'destructive',
      });
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const actions: DataTableAction<PermissionData>[] = [
    {
      label: 'Edit',
      icon: Edit,
      onClick: handleEdit,
      variant: 'ghost',
    },
    {
      label: 'Delete',
      icon: Trash2,
      onClick: handleDeleteClick,
      variant: 'ghost',
    },
  ];

  const formFields: FormField[] = [
    {
      name: 'name',
      label: 'Permission Name',
      type: 'text',
      required: true,
      placeholder: 'Enter permission name (e.g., create-course, edit-user)',
    },
  ];

  const initialFormData = editingPermission
    ? {
        name: editingPermission.name,
      }
    : undefined;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex items-center gap-3">
                <Lock className="h-8 w-8" />
                <div>
                  <h1 className="text-3xl font-bold">Permissions Management</h1>
                  <p className="text-muted-foreground">
                    Manage system permissions and access controls
                  </p>
                </div>
              </div>

              <DataTable
        columns={columns}
        data={permissions}
        pagination={pagination}
        onPageChange={handlePageChange}
        onPerPageChange={handlePerPageChange}
        actions={actions}
        onAdd={handleAdd}
        addButtonLabel="Add Permission"
        isLoading={isLoading}
      />

              <DataFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingPermission ? 'Edit Permission' : 'Add New Permission'}
        description={
          editingPermission
            ? 'Update permission information'
            : 'Create a new permission'
        }
        fields={formFields}
        initialData={initialFormData}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />

              <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the permission "{permissionToDelete?.name}". This
              action cannot be undone and may affect roles that have this permission.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isSubmitting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isSubmitting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
