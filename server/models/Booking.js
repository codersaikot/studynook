import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      // Stored as YYYY-MM-DD string for simple, unambiguous comparisons
      type: String,
      required: [true, "Booking date is required"],
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"],
      index: true,
    },
    startTime: {
      // 24hr "HH:mm"
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid start time"],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid end time"],
    },
    totalHours: {
      type: Number,
      required: true,
      min: 0.5,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["upcoming", "completed", "cancelled"],
      default: "upcoming",
      index: true,
    },
    notes: {
      type: String,
      maxlength: 500,
      default: "",
    },
  },
  { timestamps: true }
);

// Compound index to speed up conflict-detection queries
bookingSchema.index({ room: 1, date: 1, status: 1 });

export default mongoose.model("Booking", bookingSchema);
