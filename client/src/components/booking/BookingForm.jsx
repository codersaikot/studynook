import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Calendar, Clock, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useRoomSlots } from "../../hooks/useBookings";
import { useCreateBooking } from "../../hooks/useBookings";
import { formatCurrency, formatTime12h, todayISO } from "../../utils/format";
import Button from "../ui/Button";
import FormField from "../ui/FormField";

const BookingForm = ({ room }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const createBooking = useCreateBooking();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: { date: todayISO(), startTime: "", endTime: "" },
  });

  const date = watch("date");
  const startTime = watch("startTime");
  const endTime = watch("endTime");

  const { data: slotsData } = useRoomSlots(room._id, date);

  const totalHours = useMemo(() => {
    if (!startTime || !endTime) return 0;
    const [sh, sm] = startTime.split(":").map(Number);
    const [eh, em] = endTime.split(":").map(Number);
    const diff = eh * 60 + em - (sh * 60 + sm);
    return diff > 0 ? Math.round((diff / 60) * 100) / 100 : 0;
  }, [startTime, endTime]);

  const totalPrice = Math.round(totalHours * room.hourlyRate * 100) / 100;

  const onSubmit = async (values) => {
    if (!isAuthenticated) {
      toast.error("Please log in to book a room");
      navigate("/login");
      return;
    }
    if (totalHours <= 0) {
      toast.error("End time must be after start time");
      return;
    }
    await createBooking.mutateAsync({
      room: room._id,
      date: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      notes: values.notes,
    });
    reset({ date: values.date, startTime: "", endTime: "", notes: "" });
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit(onSubmit)}
      className="card sticky top-24 space-y-5 p-6"
    >
      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold">{formatCurrency(room.hourlyRate)}</span>
        <span className="text-sm text-gray-500">/ hour</span>
      </div>

      <FormField label="Date" error={errors.date?.message}>
        <div className="relative">
          <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="date"
            min={todayISO()}
            className="input-field pl-10"
            {...register("date", { required: "Date is required" })}
          />
        </div>
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Start time" error={errors.startTime?.message}>
          <div className="relative">
            <Clock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input type="time" className="input-field pl-10" {...register("startTime", { required: "Required" })} />
          </div>
        </FormField>
        <FormField label="End time" error={errors.endTime?.message}>
          <div className="relative">
            <Clock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input type="time" className="input-field pl-10" {...register("endTime", { required: "Required" })} />
          </div>
        </FormField>
      </div>

      {slotsData?.bookedSlots?.length > 0 && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-700 dark:text-amber-400">
          <div className="mb-1 flex items-center gap-1.5 font-medium">
            <AlertCircle className="h-3.5 w-3.5" /> Already booked on this date:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {slotsData.bookedSlots.map((s, i) => (
              <span key={i} className="rounded-md bg-white/70 dark:bg-gray-900/50 px-2 py-0.5">
                {formatTime12h(s.startTime)} – {formatTime12h(s.endTime)}
              </span>
            ))}
          </div>
        </div>
      )}

      {totalHours > 0 && (
        <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-gray-800/60 px-4 py-3 text-sm">
          <span className="text-gray-500">
            {totalHours} hr{totalHours !== 1 ? "s" : ""} × {formatCurrency(room.hourlyRate)}
          </span>
          <span className="font-bold">{formatCurrency(totalPrice)}</span>
        </div>
      )}

      <Button type="submit" variant="primary" className="w-full" loading={createBooking.isPending}>
        {isAuthenticated ? "Book This Room" : "Log in to Book"}
      </Button>
      <p className="text-center text-xs text-gray-400">You won't be charged yet. Confirm your details before booking.</p>
    </motion.form>
  );
};

export default BookingForm;
