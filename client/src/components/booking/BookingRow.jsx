import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Calendar, Clock, X } from "lucide-react";
import { formatCurrency, formatDate, formatTime12h } from "../../utils/format";
import Button from "../ui/Button";
import { useCancelBooking } from "../../hooks/useBookings";

const statusStyles = {
  upcoming: "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
  completed: "bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  cancelled: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
};

const BookingRow = ({ booking, showUser = false }) => {
  const cancelBooking = useCancelBooking();

  return (
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
      <Link to={`/rooms/${booking.room?._id}`} className="shrink-0">
        <img src={booking.room?.images?.[0]} alt={booking.room?.name} className="h-16 w-16 rounded-xl object-cover" />
      </Link>

      <div className="flex-1">
        <div className="flex items-center gap-2">
          <Link to={`/rooms/${booking.room?._id}`} className="font-semibold hover:text-brand-600">
            {booking.room?.name || "Room"}
          </Link>
          <span className={`badge ${statusStyles[booking.status]}`}>{booking.status}</span>
        </div>
        {showUser && booking.user && <p className="text-xs text-gray-400">Booked by {booking.user.name}</p>}
        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" /> {formatDate(booking.date)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {formatTime12h(booking.startTime)} – {formatTime12h(booking.endTime)}
          </span>
          <span className="font-medium text-gray-700 dark:text-gray-200">{formatCurrency(booking.totalPrice)}</span>
        </div>
      </div>

      {booking.status === "upcoming" && !showUser && (
        <Button
          variant="danger"
          icon={X}
          className="!px-3 !py-1.5 text-xs shrink-0"
          loading={cancelBooking.isPending}
          onClick={() => cancelBooking.mutate(booking._id)}
        >
          Cancel
        </Button>
      )}
    </motion.div>
  );
};

export default BookingRow;
