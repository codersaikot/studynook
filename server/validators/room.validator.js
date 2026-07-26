import { body } from "express-validator";

export const roomValidator = [
  body("name").trim().isLength({ min: 3, max: 100 }).withMessage("Name must be 3-100 characters"),
  body("description").trim().isLength({ min: 20, max: 2000 }).withMessage("Description must be at least 20 characters"),
  body("images").isArray({ min: 1 }).withMessage("At least one image URL is required"),
  body("floor").isInt({ min: 0, max: 200 }).withMessage("Floor must be a valid number"),
  body("capacity").isInt({ min: 1, max: 500 }).withMessage("Capacity must be a valid number"),
  body("hourlyRate").isFloat({ min: 0 }).withMessage("Hourly rate must be a positive number"),
  body("amenities").optional().isArray().withMessage("Amenities must be an array"),
];
