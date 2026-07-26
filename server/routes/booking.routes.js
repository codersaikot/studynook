import { Router } from "express";
import {
  createBooking,
  getRoomSlotsForDate,
  getMyBookings,
  cancelBooking,
  getOwnerBookings,
} from "../controllers/booking.controller.js";
import { bookingValidator } from "../validators/booking.validator.js";
import { validate } from "../middlewares/validate.middleware.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(protect);

router.post("/", bookingValidator, validate, createBooking);
router.get("/my", getMyBookings);
router.get("/owner", getOwnerBookings);
router.get("/room/:roomId/slots", getRoomSlotsForDate);
router.patch("/:id/cancel", cancelBooking);

export default router;
