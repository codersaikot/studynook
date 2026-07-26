import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Home, CalendarCheck, DoorOpen, Users } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useAuth } from "../context/AuthContext";
import { useMyRooms } from "../hooks/useRooms";
import { useOwnerBookings, useMyBookings } from "../hooks/useBookings";
import ManageRoomCard from "../components/room/ManageRoomCard";
import BookingRow from "../components/booking/BookingRow";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";
import { RoomGridSkeleton } from "../components/ui/Skeleton";

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="card flex items-center gap-4 p-5">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
      <Icon className="h-5.5 w-5.5" />
    </div>
    <div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  </div>
);

const Dashboard = () => {
  usePageTitle("Dashboard");
  const { user } = useAuth();
  const [tab, setTab] = useState("rooms");

  const { data: myRoomsData, isLoading: roomsLoading } = useMyRooms();
  const { data: ownerBookingsData, isLoading: ownerLoading } = useOwnerBookings();
  const { data: myBookingsData } = useMyBookings("upcoming");

  const rooms = myRoomsData?.rooms || [];
  const ownerBookings = ownerBookingsData?.bookings || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage your rooms and bookings from one place</p>
        </div>
        <Link to="/rooms/add">
          <Button variant="primary" icon={Plus}>
            Add Room
          </Button>
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard icon={DoorOpen} label="Rooms Listed" value={rooms.length} />
        <StatCard icon={CalendarCheck} label="Upcoming Bookings" value={myBookingsData?.bookings?.length ?? "–"} />
        <StatCard icon={Users} label="Reservations Received" value={ownerBookings.length} />
        <StatCard icon={Home} label="Total Room Bookings" value={rooms.reduce((sum, r) => sum + (r.bookingCount || 0), 0)} />
      </div>

      <div className="mt-10 flex gap-2 border-b border-gray-100 dark:border-gray-800">
        {[
          { key: "rooms", label: "My Rooms" },
          { key: "reservations", label: "Reservations Received" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`relative px-4 py-3 text-sm font-medium transition-colors ${
              tab === t.key ? "text-brand-600 dark:text-brand-400" : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            {t.label}
            {tab === t.key && (
              <motion.span layoutId="dash-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-600" />
            )}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "rooms" ? (
          roomsLoading ? (
            <RoomGridSkeleton count={3} />
          ) : !rooms.length ? (
            <EmptyState
              icon={DoorOpen}
              title="You haven't listed any rooms yet"
              description="Add your first study room and start receiving bookings."
              action={
                <Link to="/rooms/add">
                  <Button variant="primary" icon={Plus}>
                    Add Your First Room
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {rooms.map((room) => (
                  <ManageRoomCard key={room._id} room={room} />
                ))}
              </AnimatePresence>
            </div>
          )
        ) : ownerLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton h-20 w-full" />
            ))}
          </div>
        ) : !ownerBookings.length ? (
          <EmptyState icon={CalendarCheck} title="No reservations yet" description="Once someone books one of your rooms, it'll show up here." />
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {ownerBookings.map((b) => (
                <BookingRow key={b._id} booking={b} showUser />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
