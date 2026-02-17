import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { DataTable } from '@/components/DataTable';
import { DataFormDialog, FormField } from '@/components/DataFormDialog';
import { roleService, permissionService } from '@/services/managementService';
import { RoleData, Column, DataTableAction, PermissionData } from '@/types/dataTable';
import { Edit, Trash2, Shield } from 'lucide-react';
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

export function Roles() {
  const { isAuthenticated } = useAuth();
  const [roles, setRoles] = useState<RoleData[]>([]);
  const [columns, setColumns] = useState<Column[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleData | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<RoleData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availablePermissions, setAvailablePermissions] = useState<PermissionData[]>([]);
  const { toast } = useToast();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const fetchRoles = async (page = 1, perPageValue = perPage) => {
    setIsLoading(true);
    try {
      const response = await roleService.getAll(page, perPageValue);
      setRoles(response.data);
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
        description: error.message || 'Failed to fetch roles',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await permissionService.getAll(1, 100); // Get all permissions
      setAvailablePermissions(response.data);
    } catch (error) {
      console.error('Failed to fetch permissions:', error);
    }
  };

  useEffect(() => {
    fetchRoles(currentPage, perPage);
    fetchPermissions();
  }, [currentPage, perPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePerPageChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const handleAdd = () => {
    setEditingRole(null);
    setDialogOpen(true);
  };

  const handleEdit = (role: RoleData) => {
    setEditingRole(role);
    setDialogOpen(true);
  };

  const handleDeleteClick = (role: RoleData) => {
    setRoleToDelete(role);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!roleToDelete) return;

    setIsSubmitting(true);
    try {
      await roleService.delete(roleToDelete.id);
      toast({
        title: 'Success',
        description: 'Role deleted successfully',
      });
      fetchRoles(currentPage, perPage);
      setDeleteDialogOpen(false);
      setRoleToDelete(null);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete role',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (data: Record<string, any>) => {
    setIsSubmitting(true);
    try {
      // Transform permission IDs to the format expected by the backend
      const { permissions, ...rest } = data;
      const submitData: any = {
        ...rest,
        permission_ids: permissions || [],
      };

      if (editingRole) {
        await roleService.update(editingRole.id, submitData);
        toast({
          title: 'Success',
          description: 'Role updated successfully',
        });
      } else {
        await roleService.create(submitData);
        toast({
          title: 'Success',
          description: 'Role created successfully',
        });
      }
      fetchRoles(currentPage, perPage);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || `Failed to ${editingRole ? 'update' : 'create'} role`,
        variant: 'destructive',
      });
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const actions: DataTableAction<RoleData>[] = [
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
      show: (role) => !['superadmin', 'admin'].includes(role.name.toLowerCase()), // Prevent deletion of critical roles
    },
  ];

  const formFields: FormField[] = [
    {
      name: 'name',
      label: 'Role Name',
      type: 'text',
      required: true,
      placeholder: 'Enter role name (e.g., instructor, student)',
    },
    {
      name: 'permissions',
      label: 'Permissions',
      type: 'multiselect',
      options: availablePermissions.map((permission) => ({
        value: permission.id,
        label: permission.name,
      })),
    },
  ];

  const initialFormData = editingRole
    ? {
        name: editingRole.name,
        permissions: editingRole.permissions?.map((p) => p.id) || [],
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
                <Shield className="h-8 w-8" />
                <div>
                  <h1 className="text-3xl font-bold">Roles Management</h1>
                  <p className="text-muted-foreground">
                    Manage roles and assign permissions
                  </p>
                </div>
              </div>

              <DataTable
        columns={columns}
        data={roles}
        pagination={pagination}
        onPageChange={handlePageChange}
        onPerPageChange={handlePerPageChange}
        actions={actions}
        onAdd={handleAdd}
        addButtonLabel="Add Role"
        isLoading={isLoading}
      />

              <DataFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingRole ? 'Edit Role' : 'Add New Role'}
        description={
          editingRole
            ? 'Update role information and permissions'
            : 'Create a new role with permissions'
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
              This will permanently delete the role "{roleToDelete?.name}". This
              action cannot be undone and may affect users assigned to this role.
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
