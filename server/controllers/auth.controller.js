import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { signToken, setAuthCookie, clearAuthCookie } from "../utils/token.js";
import { ENV } from "../config/env.js";

const googleClient = ENV.GOOGLE_CLIENT_ID ? new OAuth2Client(ENV.GOOGLE_CLIENT_ID) : null;

// @desc    Register a new user
// @route   POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({ name, email, password, authProvider: "local" });
  const token = signToken({ id: user._id });
  setAuthCookie(res, token);

  res.status(201).json({ success: true, message: "Registered successfully", user: user.toSafeObject() });
});

// @desc    Login with email/password
// @route   POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || user.authProvider !== "local") {
    throw new ApiError(401, "Invalid email or password");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = signToken({ id: user._id });
  setAuthCookie(res, token);

  res.status(200).json({ success: true, message: "Logged in successfully", user: user.toSafeObject() });
});

// @desc    Login/Register via Google Identity Services credential
// @route   POST /api/auth/google
export const googleAuth = asyncHandler(async (req, res) => {
  if (!googleClient) {
    throw new ApiError(500, "Google login is not configured on this server");
  }

  const { credential } = req.body;

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: ENV.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload?.email) {
    throw new ApiError(400, "Unable to verify Google account");
  }

  let user = await User.findOne({ email: payload.email });

  if (!user) {
    user = await User.create({
      name: payload.name || payload.email.split("@")[0],
      email: payload.email,
      photo: payload.picture || "",
      authProvider: "google",
      googleId: payload.sub,
    });
  } else if (user.authProvider !== "google") {
    user.authProvider = "google";
    user.googleId = payload.sub;
    if (!user.photo) user.photo = payload.picture || "";
    await user.save();
  }

  const token = signToken({ id: user._id });
  setAuthCookie(res, token);

  res.status(200).json({ success: true, message: "Logged in with Google", user: user.toSafeObject() });
});

// @desc    Logout - clear cookie
// @route   POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

// @desc    Get currently logged in user
// @route   GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user.toSafeObject() });
});
