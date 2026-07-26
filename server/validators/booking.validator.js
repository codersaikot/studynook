import { body } from "express-validator";

export const bookingValidator = [
  body("room").isMongoId().withMessage("Valid room ID is required"),
  body("date")
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Date must be in YYYY-MM-DD format")
    .custom((value) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const bookingDate = new Date(value + "T00:00:00");
      if (bookingDate < today) {
        throw new Error("Cannot book a date in the past");
      }
      return true;
    }),
  body("startTime").matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage("Invalid start time"),
  body("endTime").matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage("Invalid end time"),
];
