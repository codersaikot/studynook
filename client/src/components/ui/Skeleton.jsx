export const RoomCardSkeleton = () => (
  <div className="card overflow-hidden">
    <div className="skeleton h-48 w-full rounded-none" />
    <div className="space-y-3 p-5">
      <div className="skeleton h-5 w-3/4" />
      <div className="skeleton h-4 w-1/2" />
      <div className="flex gap-2">
        <div className="skeleton h-6 w-16" />
        <div className="skeleton h-6 w-16" />
      </div>
      <div className="skeleton h-9 w-full" />
    </div>
  </div>
);

export const RoomGridSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <RoomCardSkeleton key={i} />
    ))}
  </div>
);

export const BookingRowSkeleton = () => (
  <div className="card flex items-center gap-4 p-4">
    <div className="skeleton h-16 w-16 shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="skeleton h-4 w-1/3" />
      <div className="skeleton h-3 w-1/4" />
    </div>
    <div className="skeleton h-8 w-20" />
  </div>
);
