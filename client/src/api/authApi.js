import axiosClient from "./axiosClient";

export const registerApi = (data) => axiosClient.post("/auth/register", data).then((r) => r.data);

export const loginApi = (data) => axiosClient.post("/auth/login", data).then((r) => r.data);

export const googleAuthApi = (credential) =>
  axiosClient.post("/auth/google", { credential }).then((r) => r.data);

export const logoutApi = () => axiosClient.post("/auth/logout").then((r) => r.data);

export const getMeApi = () => axiosClient.get("/auth/me").then((r) => r.data);
