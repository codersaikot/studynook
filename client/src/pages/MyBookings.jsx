import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { CalendarX, Search } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useMyBookings } from "../hooks/useBookings";
import { BookingRowSkeleton } from "../components/ui/Skeleton";
import BookingRow from "../components/booking/BookingRow";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";

const TABS = [
  { key: "", label: "All" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const MyBookings = () => {
  usePageTitle("My Bookings");
  const [tab, setTab] = useState("");
  const { data, isLoading } = useMyBookings(tab);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold">My Bookings</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Track and manage your study room reservations</p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`badge shrink-0 border transition-colors ${
              tab === t.key
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <BookingRowSkeleton key={i} />)
        ) : !data?.bookings?.length ? (
          <EmptyState
            icon={CalendarX}
            title="No bookings here"
            description="You haven't made any bookings in this category yet."
            action={
              <Link to="/rooms">
                <Button variant="primary" icon={Search}>
                  Browse Rooms
                </Button>
              </Link>
            }
          />
        ) : (
          <AnimatePresence>
            {data.bookings.map((b) => (
              <BookingRow key={b._id} booking={b} />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
