import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Tags, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DataFormDialog, FormField } from '@/components/DataFormDialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { TableSkeleton } from '@/components/loading/PageSkeletons';
import { categoryService } from '@/services/categoryService';
import { Category } from '@/types/course';

type CategoryRow = Category & { courses_count?: number };

export function Categories() {
  const { isAuthenticated, hasRole } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRow | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryRow | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canManageCategories = hasRole('admin') || hasRole('superadmin');

  const { data, isPending: isLoading } = useQuery({
    queryKey: ['categories', { page: currentPage, perPage }],
    enabled: isAuthenticated && canManageCategories,
    queryFn: () => categoryService.getAll(currentPage, perPage),
  });

  const categories = data?.data || [];
  const pagination = data
    ? {
        current_page: data.current_page,
        last_page: data.last_page,
        per_page: data.per_page,
        total: data.total,
        from: data.from,
        to: data.to,
      }
    : null;

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'name',
        label: 'Category Name',
        type: 'text',
        required: true,
        placeholder: 'Enter category name',
      },
      {
        name: 'description',
        label: 'Description',
        type: 'text',
        placeholder: 'Enter category description',
      },
      {
        name: 'is_active',
        label: 'Status',
        type: 'select',
        options: [
          { value: '1', label: 'Active' },
          { value: '0', label: 'Inactive' },
        ],
      },
    ],
    []
  );

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (!canManageCategories) {
    return <Navigate to="/dashboard" replace />;
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePerPageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setPerPage(Number(event.target.value));
    setCurrentPage(1);
  };

  const handleAdd = () => {
    setEditingCategory(null);
    setDialogOpen(true);
  };

  const handleEdit = (category: CategoryRow) => {
    setEditingCategory(category);
    setDialogOpen(true);
  };

  const handleDeleteClick = (category: CategoryRow) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async (data: Record<string, any>) => {
    setIsSubmitting(true);
    try {
      const submitData = {
        name: String(data.name || '').trim(),
        description: String(data.description || '').trim(),
        is_active: String(data.is_active) === '1',
      };

      if (editingCategory) {
        await categoryService.update(editingCategory.id, submitData);
        toast({ title: 'Success', description: 'Category updated successfully' });
      } else {
        await categoryService.create(submitData);
        toast({ title: 'Success', description: 'Category created successfully' });
      }

      await queryClient.invalidateQueries({ queryKey: ['categories'] });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || `Failed to ${editingCategory ? 'update' : 'create'} category`,
        variant: 'destructive',
      });
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!categoryToDelete) return;

    setIsSubmitting(true);
    try {
      await categoryService.delete(categoryToDelete.id);
      toast({ title: 'Success', description: 'Category deleted successfully' });
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      setDeleteDialogOpen(false);
      setCategoryToDelete(null);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to delete category', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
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
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Tags className="h-8 w-8" />
                  <div>
                    <h1 className="text-3xl font-bold">Categories Management</h1>
                    <p className="text-muted-foreground">Manage course categories for the platform</p>
                  </div>
                </div>
                <Button onClick={handleAdd}>+ Add Category</Button>
              </div>

              <Card>
                <CardContent className="pt-6">
                  {isLoading ? (
                    <TableSkeleton rows={6} columns={6} />
                  ) : categories.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No categories available.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>SL No</TableHead>
                          <TableHead>Name</TableHead>
                          <TableHead>Slug</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Courses</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {categories.map((category, index) => (
                          <TableRow key={category.id}>
                            <TableCell>{(pagination?.from ?? 0) + index}</TableCell>
                            <TableCell className="font-medium">{category.name}</TableCell>
                            <TableCell>{category.slug}</TableCell>
                            <TableCell>{category.description || '-'}</TableCell>
                            <TableCell>{category.courses_count ?? 0}</TableCell>
                            <TableCell>
                              <Badge variant={category.is_active ? 'default' : 'secondary'}>
                                {category.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right space-x-2">
                              <Button variant="ghost" size="sm" onClick={() => handleEdit(category)}>
                                <Edit className="h-4 w-4 mr-1" /> Edit
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(category)}>
                                <Trash2 className="h-4 w-4 mr-1" /> Delete
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>

              {pagination && pagination.last_page > 1 && (
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-muted-foreground">
                      Showing {pagination.from} to {pagination.to} of {pagination.total} results
                    </p>
                    <select
                      value={perPage}
                      onChange={handlePerPageChange}
                      className="h-8 rounded-md border border-input bg-background px-3 py-1 text-sm"
                    >
                      <option value={5}>5 per page</option>
                      <option value={10}>10 per page</option>
                      <option value={20}>20 per page</option>
                      <option value={50}>50 per page</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handlePageChange(1)} disabled={pagination.current_page === 1}>
                      <ChevronsLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handlePageChange(Math.max(1, pagination.current_page - 1))} disabled={pagination.current_page === 1}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="px-2 text-sm">Page {pagination.current_page} of {pagination.last_page}</span>
                    <Button variant="outline" size="sm" onClick={() => handlePageChange(Math.min(pagination.last_page, pagination.current_page + 1))} disabled={pagination.current_page === pagination.last_page}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handlePageChange(pagination.last_page)} disabled={pagination.current_page === pagination.last_page}>
                      <ChevronsRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      <DataFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
        description={editingCategory ? 'Update the category details.' : 'Create a new category.'}
        fields={formFields}
        initialData={editingCategory ? {
          name: editingCategory.name,
          description: editingCategory.description || '',
          is_active: editingCategory.is_active ? '1' : '0',
        } : undefined}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the category "{categoryToDelete?.name}".
              This action cannot be undone.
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
    </SidebarProvider>
  );
}

export default Categories;