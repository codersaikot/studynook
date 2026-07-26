import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MapPin, Users, Layers } from "lucide-react";
import { formatCurrency } from "../../utils/format";

const RoomCard = ({ room, index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index, 6) * 0.05 }}
      whileHover={{ y: -4 }}
      className="card group flex h-full flex-col overflow-hidden"
    >
      <Link to={`/rooms/${room._id}`} className="flex h-full flex-col">
        <div className="relative h-48 w-full overflow-hidden">
          <img
            src={room.images?.[0]}
            alt={room.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 badge bg-white/90 text-gray-800 shadow-soft backdrop-blur">
            {formatCurrency(room.hourlyRate)}/hr
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <h3 className="line-clamp-1 text-base font-semibold text-gray-900 dark:text-white">{room.name}</h3>

          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> {room.capacity} seats
            </span>
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3.5 w-3.5" /> Floor {room.floor}
            </span>
            {room.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {room.location}
              </span>
            )}
          </div>

          {room.amenities?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {room.amenities.slice(0, 3).map((a) => (
                <span key={a} className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                  {a}
                </span>
              ))}
              {room.amenities.length > 3 && (
                <span className="badge bg-gray-100 text-gray-500 dark:bg-gray-800">+{room.amenities.length - 3}</span>
              )}
            </div>
          )}

          <div className="mt-auto pt-2 text-sm font-medium text-brand-600 dark:text-brand-400">View details →</div>
        </div>
      </Link>
    </motion.div>
  );
};

export default RoomCard;
