import Room from "../models/Room.js";
import Booking from "../models/Booking.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

// @desc    Create a new room
// @route   POST /api/rooms
export const createRoom = asyncHandler(async (req, res) => {
  const { name, description, images, floor, capacity, hourlyRate, amenities, location } = req.body;

  const room = await Room.create({
    name,
    description,
    images,
    floor,
    capacity,
    hourlyRate,
    amenities: amenities || [],
    location: location || "",
    owner: req.user._id,
  });

  res.status(201).json({ success: true, message: "Room created successfully", room });
});

// @desc    Get all rooms with search, filter, pagination
// @route   GET /api/rooms
export const getRooms = asyncHandler(async (req, res) => {
  const { search, amenities, minPrice, maxPrice, floor, page = 1, limit = 9, sort = "-createdAt" } = req.query;

  const query = { isActive: true };

  if (search) {
    query.name = { $regex: search, $options: "i" };
  }

  if (amenities) {
    const amenityList = Array.isArray(amenities) ? amenities : amenities.split(",");
    query.amenities = { $in: amenityList };
  }

  if (minPrice || maxPrice) {
    query.hourlyRate = {};
    if (minPrice) query.hourlyRate.$gte = Number(minPrice);
    if (maxPrice) query.hourlyRate.$lte = Number(maxPrice);
  }

  if (floor !== undefined && floor !== "") {
    query.floor = Number(floor);
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Math.min(50, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [rooms, total] = await Promise.all([
    Room.find(query).populate("owner", "name email photo").sort(sort).skip(skip).limit(limitNum),
    Room.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    rooms,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      limit: limitNum,
    },
  });
});

// @desc    Get latest 6 rooms (for homepage)
// @route   GET /api/rooms/latest
export const getLatestRooms = asyncHandler(async (req, res) => {
  const rooms = await Room.find({ isActive: true })
    .populate("owner", "name email photo")
    .sort("-createdAt")
    .limit(6);

  res.status(200).json({ success: true, rooms });
});

// @desc    Get single room details
// @route   GET /api/rooms/:id
export const getRoomById = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id).populate("owner", "name email photo");
  if (!room) {
    throw new ApiError(404, "Room not found");
  }
  res.status(200).json({ success: true, room });
});

// @desc    Update room (owner only)
// @route   PUT /api/rooms/:id
export const updateRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  if (room.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You are not authorized to update this room");
  }

  const allowedFields = ["name", "description", "images", "floor", "capacity", "hourlyRate", "amenities", "location", "isActive"];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) room[field] = req.body[field];
  });

  await room.save();
  res.status(200).json({ success: true, message: "Room updated successfully", room });
});

// @desc    Delete room (owner only)
// @route   DELETE /api/rooms/:id
export const deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  if (room.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You are not authorized to delete this room");
  }

  await Booking.deleteMany({ room: room._id, status: "upcoming" });
  await room.deleteOne();

  res.status(200).json({ success: true, message: "Room deleted successfully" });
});

// @desc    Get rooms owned by the logged-in user
// @route   GET /api/rooms/my/rooms
export const getMyRooms = asyncHandler(async (req, res) => {
  const rooms = await Room.find({ owner: req.user._id }).sort("-createdAt");
  res.status(200).json({ success: true, rooms });
});

// @desc    Get distinct amenities for filter UI
// @route   GET /api/rooms/meta/amenities
export const getAmenityOptions = asyncHandler(async (req, res) => {
  const amenities = await Room.distinct("amenities", { isActive: true });
  res.status(200).json({ success: true, amenities });
});
