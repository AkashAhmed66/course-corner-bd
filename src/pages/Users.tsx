import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { DataTable } from '@/components/DataTable';
import { DataFormDialog, FormField } from '@/components/DataFormDialog';
import { userService, roleService } from '@/services/managementService';
import { User, Column, DataTableAction, RoleData } from '@/types/dataTable';
import { Edit, Trash2, Users as UsersIcon } from 'lucide-react';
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

export function Users() {
  const { isAuthenticated } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [columns, setColumns] = useState<Column[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableRoles, setAvailableRoles] = useState<RoleData[]>([]);
  const { toast } = useToast();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const fetchUsers = async (page = 1, perPageValue = perPage) => {
    setIsLoading(true);
    try {
      const response = await userService.getAll(page, perPageValue);
      setUsers(response.data);
      setPagination(response.pagination);
      
      // Set columns from the response, excluding some complex fields from display
      if (response.columns) {
        const displayColumns = response.columns.filter(
          (col) => !['email_verified_at', 'updated_at'].includes(col.key)
        );
        setColumns(displayColumns);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch users',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await roleService.getAll(1, 100); // Get all roles
      setAvailableRoles(response.data);
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    }
  };

  useEffect(() => {
    fetchUsers(currentPage, perPage);
    fetchRoles();
  }, [currentPage, perPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePerPageChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const handleAdd = () => {
    setEditingUser(null);
    setDialogOpen(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setDialogOpen(true);
  };

  const handleDeleteClick = (user: User) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;

    setIsSubmitting(true);
    try {
      await userService.delete(userToDelete.id);
      toast({
        title: 'Success',
        description: 'User deleted successfully',
      });
      fetchUsers(currentPage, perPage);
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete user',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (data: Record<string, any>) => {
    setIsSubmitting(true);
    try {
      // Transform role IDs to the format expected by the backend
      const { roles, ...rest } = data;
      const submitData: any = {
        ...rest,
        role_ids: roles || [], // Assuming the backend expects role_ids
      };

      if (editingUser) {
        await userService.update(editingUser.id, submitData);
        toast({
          title: 'Success',
          description: 'User updated successfully',
        });
      } else {
        await userService.create(submitData);
        toast({
          title: 'Success',
          description: 'User created successfully',
        });
      }
      fetchUsers(currentPage, perPage);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || `Failed to ${editingUser ? 'update' : 'create'} user`,
        variant: 'destructive',
      });
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const actions: DataTableAction<User>[] = [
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
      label: 'Name',
      type: 'text',
      required: true,
      placeholder: 'Enter user name',
    },
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      required: true,
      placeholder: 'Enter email address',
      disabled: !!editingUser, // Disable email editing
    },
    ...(!editingUser
      ? [
          {
            name: 'password',
            label: 'Password',
            type: 'password' as const,
            required: true,
            placeholder: 'Enter password',
          },
        ]
      : []),
    {
      name: 'roles',
      label: 'Roles',
      type: 'multiselect',
      options: availableRoles.map((role) => ({
        value: role.id,
        label: role.name,
      })),
    },
  ];

  const initialFormData = editingUser
    ? {
        name: editingUser.name,
        email: editingUser.email,
        roles: editingUser.roles?.map((r) => r.id) || [],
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
                <UsersIcon className="h-8 w-8" />
                <div>
                  <h1 className="text-3xl font-bold">Users Management</h1>
                  <p className="text-muted-foreground">
                    Manage users, assign roles and permissions
                  </p>
                </div>
              </div>

              <DataTable
        columns={columns}
        data={users}
        pagination={pagination}
        onPageChange={handlePageChange}
        onPerPageChange={handlePerPageChange}
        actions={actions}
        onAdd={handleAdd}
        addButtonLabel="Add User"
        isLoading={isLoading}
      />

              <DataFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingUser ? 'Edit User' : 'Add New User'}
        description={
          editingUser
            ? 'Update user information and roles'
            : 'Create a new user with roles'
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
              This will permanently delete the user "{userToDelete?.name}". This
              action cannot be undone.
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
