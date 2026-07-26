import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  createBookingApi,
  getRoomSlotsApi,
  getMyBookingsApi,
  getOwnerBookingsApi,
  cancelBookingApi,
} from "../api/bookingApi";

export const useRoomSlots = (roomId, date) =>
  useQuery({
    queryKey: ["slots", roomId, date],
    queryFn: () => getRoomSlotsApi(roomId, date),
    enabled: !!roomId && !!date,
  });

export const useMyBookings = (status) =>
  useQuery({
    queryKey: ["bookings", "mine", status],
    queryFn: () => getMyBookingsApi(status),
  });

export const useOwnerBookings = () =>
  useQuery({
    queryKey: ["bookings", "owner"],
    queryFn: getOwnerBookingsApi,
  });

export const useCreateBooking = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createBookingApi,
    onSuccess: (data) => {
      toast.success("Booking confirmed!");
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["slots", data.booking.room._id] });
    },
    onError: (err) => toast.error(err.message),
  });
};

export const useCancelBooking = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cancelBookingApi,
    onSuccess: () => {
      toast.success("Booking cancelled");
      qc.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (err) => toast.error(err.message),
  });
};
