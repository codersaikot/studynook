import { Router } from "express";
import {
  createRoom,
  getRooms,
  getLatestRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  getMyRooms,
  getAmenityOptions,
} from "../controllers/room.controller.js";
import { roomValidator } from "../validators/room.validator.js";
import { validate } from "../middlewares/validate.middleware.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/latest", getLatestRooms);
router.get("/meta/amenities", getAmenityOptions);
router.get("/my/rooms", protect, getMyRooms);

router.get("/", getRooms);
router.post("/", protect, roomValidator, validate, createRoom);

router.get("/:id", getRoomById);
router.put("/:id", protect, roomValidator, validate, updateRoom);
router.delete("/:id", protect, deleteRoom);

export default router;
