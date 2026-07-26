import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Pencil, Trash2, CalendarCheck } from "lucide-react";
import { formatCurrency } from "../../utils/format";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { useState } from "react";
import { useDeleteRoom } from "../../hooks/useRooms";

const ManageRoomCard = ({ room }) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const deleteRoom = useDeleteRoom();

  const handleDelete = async () => {
    await deleteRoom.mutateAsync(room._id);
    setConfirmOpen(false);
  };

  return (
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card flex flex-col overflow-hidden sm:flex-row">
      <img src={room.images?.[0]} alt={room.name} className="h-40 w-full object-cover sm:h-auto sm:w-40" />
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="font-semibold">{room.name}</h3>
          <p className="mt-1 text-sm text-gray-500">
            {formatCurrency(room.hourlyRate)}/hr &middot; Floor {room.floor} &middot; {room.capacity} seats
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-gray-400">
            <CalendarCheck className="h-3.5 w-3.5" /> {room.bookingCount || 0} bookings
          </p>
        </div>
        <div className="mt-3 flex gap-2">
          <Link to={`/rooms/${room._id}/edit`}>
            <Button variant="outline" icon={Pencil} className="!px-3 !py-1.5 text-xs">
              Edit
            </Button>
          </Link>
          <Button variant="danger" icon={Trash2} className="!px-3 !py-1.5 text-xs" onClick={() => setConfirmOpen(true)}>
            Delete
          </Button>
        </div>
      </div>

      <Modal isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} title="Delete this room?">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          This will permanently delete <strong>{room.name}</strong> and cancel any upcoming bookings for it. This action
          cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleteRoom.isPending} onClick={handleDelete}>
            Delete Room
          </Button>
        </div>
      </Modal>
    </motion.div>
  );
};

export default ManageRoomCard;
