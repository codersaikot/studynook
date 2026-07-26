import axiosClient from "./axiosClient";

export const createBookingApi = (data) => axiosClient.post("/bookings", data).then((r) => r.data);

export const getRoomSlotsApi = (roomId, date) =>
  axiosClient.get(`/bookings/room/${roomId}/slots`, { params: { date } }).then((r) => r.data);

export const getMyBookingsApi = (status) =>
  axiosClient.get("/bookings/my", { params: status ? { status } : {} }).then((r) => r.data);

export const getOwnerBookingsApi = () => axiosClient.get("/bookings/owner").then((r) => r.data);

export const cancelBookingApi = (id) => axiosClient.patch(`/bookings/${id}/cancel`).then((r) => r.data);
