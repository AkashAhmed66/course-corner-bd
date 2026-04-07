import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Plus,
} from 'lucide-react';
import { Column, PaginationInfo, DataTableAction } from '@/types/dataTable';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

interface DataTableProps<T = any> {
  columns: Column[];
  data: T[];
  pagination?: PaginationInfo;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
  actions?: DataTableAction<T>[];
  onAdd?: () => void;
  addButtonLabel?: string;
  isLoading?: boolean;
  showPagination?: boolean;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  pagination,
  onPageChange,
  onPerPageChange,
  actions,
  onAdd,
  addButtonLabel = 'Add New',
  isLoading = false,
  showPagination = true,
}: DataTableProps<T>) {
  const [perPage, setPerPage] = useState(pagination?.per_page || 10);

  const renderCellValue = (column: Column, value: any, row: T) => {
    if (column.render) {
      return column.render(value, row);
    }

    switch (column.type) {
      case 'datetime':
        return value ? format(new Date(value), 'MMM dd, yyyy HH:mm') : '-';
      case 'array':
        if (Array.isArray(value) && value.length > 0) {
          // Check if it's an array of objects (like roles/permissions)
          if (typeof value[0] === 'object' && value[0].name) {
            return (
              <div className="flex flex-wrap gap-1">
                {value.map((item: any, idx: number) => (
                  <Badge key={idx} variant="secondary">
                    {item.name}
                  </Badge>
                ))}
              </div>
            );
          }
          // Simple array
          return (
            <div className="flex flex-wrap gap-1">
              {value.map((item: any, idx: number) => (
                <Badge key={idx} variant="secondary">
                  {String(item)}
                </Badge>
              ))}
            </div>
          );
        }
        return '-';
      case 'boolean':
        return value ? (
          <Badge variant="default">Yes</Badge>
        ) : (
          <Badge variant="secondary">No</Badge>
        );
      default:
        return value || '-';
    }
  };

  const handlePerPageChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    onPerPageChange?.(newPerPage);
  };

  return (
    <div className="space-y-4">
      {/* Header with Add Button */}
      {onAdd && (
        <div className="flex justify-end">
          <Button onClick={onAdd} className="gap-2">
            <Plus className="h-4 w-4" />
            {addButtonLabel}
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key}>{column.label}</TableHead>
              ))}
              {actions && actions.length > 0 && (
                <TableHead className="text-right">Actions</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`}>
                  {columns.map((column) => (
                    <TableCell key={`${column.key}-${rowIndex}`}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                  {actions && actions.length > 0 && (
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Skeleton className="h-8 w-16" />
                        <Skeleton className="h-8 w-16" />
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="text-center h-24"
                >
                  No data available
                </TableCell>
              </TableRow>
            ) : (
              data.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {columns.map((column) => (
                    <TableCell key={column.key}>
                      {renderCellValue(column, row[column.key], row)}
                    </TableCell>
                  ))}
                  {actions && actions.length > 0 && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {actions.map((action, actionIndex) => {
                          const show = action.show ? action.show(row) : true;
                          if (!show) return null;
                          
                          return (
                            <Button
                              key={actionIndex}
                              variant={action.variant || 'ghost'}
                              size="sm"
                              onClick={() => action.onClick(row)}
                              className="gap-1"
                            >
                              {action.icon && (
                                <action.icon className="h-4 w-4" />
                              )}
                              {action.label}
                            </Button>
                          );
                        })}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {showPagination && pagination && (
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">
              Showing {pagination.from} to {pagination.to} of{' '}
              {pagination.total} results
            </p>
            <select
              value={perPage}
              onChange={(e) => handlePerPageChange(Number(e.target.value))}
              className="h-8 rounded-md border border-input bg-background px-3 py-1 text-sm"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(1)}
              disabled={pagination.current_page === 1}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(pagination.current_page - 1)}
              disabled={pagination.current_page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm">
              Page {pagination.current_page} of {pagination.last_page}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(pagination.current_page + 1)}
              disabled={pagination.current_page === pagination.last_page}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(pagination.last_page)}
              disabled={pagination.current_page === pagination.last_page}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
