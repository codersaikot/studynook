import { Router } from "express";
import rateLimit from "express-rate-limit";
import { register, login, googleAuth, logout, getMe } from "../controllers/auth.controller.js";
import { registerValidator, loginValidator, googleAuthValidator } from "../validators/auth.validator.js";
import { validate } from "../middlewares/validate.middleware.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: "Too many attempts. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/register", authLimiter, registerValidator, validate, register);
router.post("/login", authLimiter, loginValidator, validate, login);
router.post("/google", authLimiter, googleAuthValidator, validate, googleAuth);
router.post("/logout", logout);
router.get("/me", protect, getMe);

export default router;
