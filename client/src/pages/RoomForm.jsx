import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Trash2, ImagePlus } from "lucide-react";
import toast from "react-hot-toast";
import { usePageTitle } from "../hooks/usePageTitle";
import { useRoom, useCreateRoom, useUpdateRoom } from "../hooks/useRooms";
import FormField from "../components/ui/FormField";
import Button from "../components/ui/Button";

const AMENITY_SUGGESTIONS = ["Wi-Fi", "Whiteboard", "Projector", "Power Outlets", "Air Conditioning", "Soundproof", "Video Conferencing", "Natural Light"];

const RoomForm = () => {
  const { id } = useParams();
  const isEdit = !!id;
  usePageTitle(isEdit ? "Edit Room" : "Add Room");
  const navigate = useNavigate();

  const { data: existing } = useRoom(id);
  const createRoom = useCreateRoom();
  const updateRoom = useUpdateRoom();

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      description: "",
      images: [{ url: "" }],
      floor: "",
      capacity: "",
      hourlyRate: "",
      location: "",
      amenities: [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "images" });
  const selectedAmenities = watch("amenities") || [];

  useEffect(() => {
    if (isEdit && existing?.room) {
      const r = existing.room;
      reset({
        name: r.name,
        description: r.description,
        images: r.images.map((url) => ({ url })),
        floor: r.floor,
        capacity: r.capacity,
        hourlyRate: r.hourlyRate,
        location: r.location || "",
        amenities: r.amenities || [],
      });
    }
  }, [isEdit, existing, reset]);

  const toggleAmenity = (a) => {
    if (selectedAmenities.includes(a)) {
      setValue("amenities", selectedAmenities.filter((x) => x !== a));
    } else {
      setValue("amenities", [...selectedAmenities, a]);
    }
  };

  const onSubmit = async (values) => {
    const payload = {
      name: values.name,
      description: values.description,
      images: values.images.map((i) => i.url).filter(Boolean),
      floor: Number(values.floor),
      capacity: Number(values.capacity),
      hourlyRate: Number(values.hourlyRate),
      location: values.location,
      amenities: values.amenities,
    };

    if (!payload.images.length) {
      toast.error("Please add at least one image URL");
      return;
    }

    try {
      if (isEdit) {
        await updateRoom.mutateAsync({ id, data: payload });
      } else {
        await createRoom.mutateAsync(payload);
      }
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">{isEdit ? "Edit Room" : "Add a New Room"}</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Fill in the details below to {isEdit ? "update your" : "list a new"} study room.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="card mt-8 space-y-5 p-6">
          <FormField label="Room name" error={errors.name?.message}>
            <input className="input-field" placeholder="e.g. The Quiet Corner" {...register("name", { required: "Name is required", minLength: { value: 3, message: "Min 3 characters" } })} />
          </FormField>

          <FormField label="Description" error={errors.description?.message}>
            <textarea
              rows={4}
              className="input-field resize-none"
              placeholder="Describe the room, its atmosphere, and what makes it great for studying..."
              {...register("description", { required: "Description is required", minLength: { value: 20, message: "Min 20 characters" } })}
            />
          </FormField>

          <FormField label="Image URLs" error={errors.images?.message} hint="Paste direct image links (from Unsplash, Cloudinary, etc.)">
            <div className="space-y-2">
              {fields.map((field, i) => (
                <div key={field.id} className="flex gap-2">
                  <div className="relative flex-1">
                    <ImagePlus className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      className="input-field pl-10"
                      placeholder="https://..."
                      {...register(`images.${i}.url`)}
                    />
                  </div>
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(i)} className="rounded-xl border border-gray-200 dark:border-gray-700 px-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => append({ url: "" })}
                className="flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add another image
              </button>
            </div>
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Floor" error={errors.floor?.message}>
              <input type="number" min="0" className="input-field" {...register("floor", { required: "Required" })} />
            </FormField>
            <FormField label="Capacity" error={errors.capacity?.message}>
              <input type="number" min="1" className="input-field" {...register("capacity", { required: "Required" })} />
            </FormField>
            <FormField label="Hourly rate ($)" error={errors.hourlyRate?.message}>
              <input type="number" min="0" step="0.01" className="input-field" {...register("hourlyRate", { required: "Required" })} />
            </FormField>
          </div>

          <FormField label="Location (optional)">
            <input className="input-field" placeholder="e.g. West Wing, near the atrium" {...register("location")} />
          </FormField>

          <FormField label="Amenities">
            <div className="flex flex-wrap gap-2">
              {AMENITY_SUGGESTIONS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={`badge border transition-colors ${
                    selectedAmenities.includes(a)
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-brand-400"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </FormField>

          <div className="flex gap-3 pt-2">
            <Button type="submit" variant="primary" loading={isSubmitting}>
              {isEdit ? "Save Changes" : "Create Room"}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default RoomForm;
