import axiosClient from "./axiosClient";

export const getRoomsApi = (params) => axiosClient.get("/rooms", { params }).then((r) => r.data);

export const getLatestRoomsApi = () => axiosClient.get("/rooms/latest").then((r) => r.data);

export const getRoomByIdApi = (id) => axiosClient.get(`/rooms/${id}`).then((r) => r.data);

export const createRoomApi = (data) => axiosClient.post("/rooms", data).then((r) => r.data);

export const updateRoomApi = (id, data) => axiosClient.put(`/rooms/${id}`, data).then((r) => r.data);

export const deleteRoomApi = (id) => axiosClient.delete(`/rooms/${id}`).then((r) => r.data);

export const getMyRoomsApi = () => axiosClient.get("/rooms/my/rooms").then((r) => r.data);

export const getAmenityOptionsApi = () => axiosClient.get("/rooms/meta/amenities").then((r) => r.data);
