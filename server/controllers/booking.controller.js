import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { calcHours, isValidTimeRange } from "../utils/time.js";

/**
 * Checks whether a requested [startTime, endTime) range on a given date
 * overlaps any existing "upcoming" booking for the same room.
 *
 * Two ranges [aStart, aEnd) and [bStart, bEnd) overlap when:
 *   aStart < bEnd AND aEnd > bStart
 *
 * We let MongoDB do this comparison directly on the stored HH:mm strings,
 * which sort/compare correctly as strings because they are zero-padded.
 */
const findConflictingBooking = async (roomId, date, startTime, endTime, excludeBookingId = null) => {
  const query = {
    room: roomId,
    date,
    status: "upcoming",
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return Booking.findOne(query);
};

// @desc    Create a booking
// @route   POST /api/bookings
export const createBooking = asyncHandler(async (req, res) => {
  const { room: roomId, date, startTime, endTime, notes } = req.body;

  if (!isValidTimeRange(startTime, endTime)) {
    throw new ApiError(400, "End time must be after start time");
  }

  const room = await Room.findById(roomId);
  if (!room || !room.isActive) {
    throw new ApiError(404, "Room not found or unavailable");
  }

  const conflict = await findConflictingBooking(roomId, date, startTime, endTime);
  if (conflict) {
    throw new ApiError(409, "This time slot overlaps with an existing booking. Please choose another time.");
  }

  const totalHours = calcHours(startTime, endTime);
  const totalPrice = Math.round(totalHours * room.hourlyRate * 100) / 100;

  const booking = await Booking.create({
    room: roomId,
    user: req.user._id,
    date,
    startTime,
    endTime,
    totalHours,
    totalPrice,
    notes: notes || "",
  });

  room.bookingCount += 1;
  await room.save();

  const populated = await booking.populate([
    { path: "room", select: "name images hourlyRate floor" },
    { path: "user", select: "name email" },
  ]);

  res.status(201).json({ success: true, message: "Room booked successfully", booking: populated });
});

// @desc    Get available/booked slots for a room on a given date (helper for the booking UI)
// @route   GET /api/bookings/room/:roomId/slots?date=YYYY-MM-DD
export const getRoomSlotsForDate = asyncHandler(async (req, res) => {
  const { roomId } = req.params;
  const { date } = req.query;

  if (!date) {
    throw new ApiError(400, "Date query parameter is required");
  }

  const bookings = await Booking.find({ room: roomId, date, status: "upcoming" })
    .select("startTime endTime")
    .sort("startTime");

  res.status(200).json({ success: true, bookedSlots: bookings });
});

// @desc    Get logged-in user's bookings
// @route   GET /api/bookings/my
export const getMyBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = { user: req.user._id };
  if (status && ["upcoming", "completed", "cancelled"].includes(status)) {
    query.status = status;
  }

  const bookings = await Booking.find(query)
    .populate("room", "name images hourlyRate floor location")
    .sort("-date -startTime");

  res.status(200).json({ success: true, bookings });
});

// @desc    Cancel a booking (only future/upcoming bookings, only by the owner of the booking)
// @route   PATCH /api/bookings/:id/cancel
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (booking.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to cancel this booking");
  }

  if (booking.status !== "upcoming") {
    throw new ApiError(400, `Cannot cancel a booking that is already ${booking.status}`);
  }

  const bookingDateTime = new Date(`${booking.date}T${booking.startTime}:00`);
  if (bookingDateTime < new Date()) {
    throw new ApiError(400, "Cannot cancel a booking that has already started");
  }

  booking.status = "cancelled";
  await booking.save();

  res.status(200).json({ success: true, message: "Booking cancelled successfully", booking });
});

// @desc    Get bookings for rooms owned by the logged-in user (room-owner dashboard)
// @route   GET /api/bookings/owner
export const getOwnerBookings = asyncHandler(async (req, res) => {
  const myRooms = await Room.find({ owner: req.user._id }).select("_id");
  const roomIds = myRooms.map((r) => r._id);

  const bookings = await Booking.find({ room: { $in: roomIds } })
    .populate("room", "name images")
    .populate("user", "name email")
    .sort("-date -startTime");

  res.status(200).json({ success: true, bookings });
});
