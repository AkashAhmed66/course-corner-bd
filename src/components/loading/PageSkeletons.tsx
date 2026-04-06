import { Skeleton } from '@/components/ui/skeleton';

export const CourseGridSkeleton = ({ count = 6 }: { count?: number }) => {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-lg border bg-card">
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex items-center gap-3 pt-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          <div className="border-t p-4">
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const TableSkeleton = ({ rows = 6, columns = 6 }: { rows?: number; columns?: number }) => {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="grid gap-3 border-b bg-muted/40 p-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-4 w-3/4" />
        ))}
      </div>
      <div className="space-y-3 p-4">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((__, colIndex) => (
              <Skeleton key={colIndex} className="h-4 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const SidebarPageSkeleton = ({
  titleWidth = 'w-64',
  subtitleWidth = 'w-80',
}: {
  titleWidth?: string;
  subtitleWidth?: string;
}) => {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Skeleton className={`h-8 ${titleWidth}`} />
        <Skeleton className={`h-4 ${subtitleWidth}`} />
      </div>
      <CourseGridSkeleton />
    </div>
  );
};
