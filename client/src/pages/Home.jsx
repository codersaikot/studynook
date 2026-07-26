import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Search, CalendarCheck, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useLatestRooms } from "../hooks/useRooms";
import RoomCard from "../components/room/RoomCard";
import { RoomGridSkeleton } from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";

const features = [
  {
    icon: Search,
    title: "Find the right room",
    desc: "Search and filter by amenities, price, floor, and capacity to find your perfect study spot.",
  },
  {
    icon: CalendarCheck,
    title: "Instant conflict-free booking",
    desc: "Real-time availability checks mean you'll never double-book a room by accident.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & reliable",
    desc: "JWT-secured accounts with encrypted sessions keep your bookings and data safe.",
  },
];

const Home = () => {
  usePageTitle("Home");
  const { data, isLoading, isError } = useLatestRooms();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-950 dark:to-brand-950/30" />
        <div className="absolute -top-24 right-0 h-96 w-96 rounded-full bg-brand-300/30 blur-3xl dark:bg-brand-600/20" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="badge mb-5 gap-1.5 bg-white/80 text-brand-700 shadow-soft backdrop-blur dark:bg-gray-900/60 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" /> Focus starts with the right room
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-6xl">
              Book the perfect <span className="text-brand-600 dark:text-brand-400">study room</span>, in seconds.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-gray-600 dark:text-gray-400">
              StudyNook helps you discover, compare, and reserve library study rooms with real-time availability —
              no double bookings, no hassle.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/rooms">
                <Button variant="primary" className="px-7 py-3 text-base" icon={Search}>
                  Browse Rooms
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" className="px-7 py-3 text-base">
                  Create Free Account
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="card p-6"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                <f.icon className="h-5.5 w-5.5" />
              </div>
              <h3 className="text-base font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Latest rooms */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Newest study rooms</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Freshly added spaces ready to book</p>
          </div>
          <Link to="/rooms" className="hidden items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-400 sm:flex">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <RoomGridSkeleton count={6} />
        ) : isError || !data?.rooms?.length ? (
          <EmptyState
            icon={Search}
            title="No rooms yet"
            description="Be the first to list a study room for others to book."
            action={
              <Link to="/rooms/add">
                <Button variant="primary">Add a Room</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.rooms.map((room, i) => (
              <RoomCard key={room._id} room={room} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
