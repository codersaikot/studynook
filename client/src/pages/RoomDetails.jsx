import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Layers, MapPin, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useRoom } from "../hooks/useRooms";
import BookingForm from "../components/booking/BookingForm";

const RoomDetails = () => {
  const { id } = useParams();
  const { data, isLoading, isError } = useRoom(id);
  const [activeImg, setActiveImg] = useState(0);

  usePageTitle(data?.room?.name || "Room Details");

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      </div>
    );
  }

  if (isError || !data?.room) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h2 className="text-xl font-semibold">Room not found</h2>
        <Link to="/rooms" className="mt-4 inline-block text-brand-600 hover:underline">
          Back to all rooms
        </Link>
      </div>
    );
  }

  const room = data.room;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/rooms" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
        <ArrowLeft className="h-4 w-4" /> Back to rooms
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-hidden rounded-2xl">
            <img src={room.images?.[activeImg]} alt={room.name} className="h-96 w-full object-cover" />
          </motion.div>
          {room.images?.length > 1 && (
            <div className="mt-3 flex gap-2">
              {room.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                    activeImg === i ? "border-brand-600" : "border-transparent opacity-70"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-8">
            <h1 className="text-3xl font-bold">{room.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4" /> Up to {room.capacity} people
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-4 w-4" /> Floor {room.floor}
              </span>
              {room.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> {room.location}
                </span>
              )}
            </div>

            <p className="mt-6 leading-relaxed text-gray-600 dark:text-gray-300">{room.description}</p>

            {room.amenities?.length > 0 && (
              <div className="mt-8">
                <h3 className="mb-3 text-base font-semibold">Amenities</h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {room.amenities.map((a) => (
                    <span key={a} className="flex items-center gap-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 px-3 py-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-brand-600" /> {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {room.owner && (
              <div className="mt-8 flex items-center gap-3 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
                {room.owner.photo ? (
                  <img src={room.owner.photo} alt={room.owner.name} className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                    {room.owner.name?.charAt(0)}
                  </span>
                )}
                <div>
                  <p className="text-sm font-medium">Listed by {room.owner.name}</p>
                  <p className="text-xs text-gray-400">{room.bookingCount || 0} total bookings</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <BookingForm room={room} />
        </div>
      </div>
    </div>
  );
};

export default RoomDetails;
