import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  getRoomsApi,
  getLatestRoomsApi,
  getRoomByIdApi,
  createRoomApi,
  updateRoomApi,
  deleteRoomApi,
  getMyRoomsApi,
  getAmenityOptionsApi,
} from "../api/roomApi";

export const useRooms = (params) =>
  useQuery({
    queryKey: ["rooms", params],
    queryFn: () => getRoomsApi(params),
    keepPreviousData: true,
  });

export const useLatestRooms = () =>
  useQuery({
    queryKey: ["rooms", "latest"],
    queryFn: getLatestRoomsApi,
  });

export const useRoom = (id) =>
  useQuery({
    queryKey: ["room", id],
    queryFn: () => getRoomByIdApi(id),
    enabled: !!id,
  });

export const useMyRooms = () =>
  useQuery({
    queryKey: ["rooms", "mine"],
    queryFn: getMyRoomsApi,
  });

export const useAmenityOptions = () =>
  useQuery({
    queryKey: ["amenities"],
    queryFn: getAmenityOptionsApi,
    staleTime: 5 * 60 * 1000,
  });

export const useCreateRoom = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createRoomApi,
    onSuccess: () => {
      toast.success("Room added successfully!");
      qc.invalidateQueries({ queryKey: ["rooms"] });
    },
    onError: (err) => toast.error(err.message),
  });
};

export const useUpdateRoom = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => updateRoomApi(id, data),
    onSuccess: (_, variables) => {
      toast.success("Room updated successfully!");
      qc.invalidateQueries({ queryKey: ["rooms"] });
      qc.invalidateQueries({ queryKey: ["room", variables.id] });
    },
    onError: (err) => toast.error(err.message),
  });
};

export const useDeleteRoom = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteRoomApi,
    onSuccess: () => {
      toast.success("Room deleted");
      qc.invalidateQueries({ queryKey: ["rooms"] });
    },
    onError: (err) => toast.error(err.message),
  });
};
