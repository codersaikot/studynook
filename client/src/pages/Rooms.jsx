import { useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useRooms, useAmenityOptions } from "../hooks/useRooms";
import { useDebounce } from "../hooks/useDebounce";
import RoomCard from "../components/room/RoomCard";
import { RoomGridSkeleton } from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";

const Rooms = () => {
  usePageTitle("Browse Rooms");
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [floor, setFloor] = useState("");
  const [amenities, setAmenities] = useState([]);
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 400);
  const { data: amenityData } = useAmenityOptions();

  const { data, isLoading, isFetching } = useRooms({
    search: debouncedSearch || undefined,
    minPrice: minPrice || undefined,
    maxPrice: maxPrice || undefined,
    floor: floor || undefined,
    amenities: amenities.length ? amenities.join(",") : undefined,
    page,
    limit: 9,
  });

  const toggleAmenity = (a) => {
    setPage(1);
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const clearFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setFloor("");
    setAmenities([]);
    setSearch("");
    setPage(1);
  };

  const hasFilters = minPrice || maxPrice || floor || amenities.length || search;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Browse Study Rooms</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {data?.pagination?.total ?? "..."} rooms available for booking
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by room name..."
            className="input-field pl-10"
          />
        </div>
        <Button variant="outline" icon={SlidersHorizontal} onClick={() => setFiltersOpen((o) => !o)}>
          Filters {amenities.length > 0 && `(${amenities.length})`}
        </Button>
      </div>

      {filtersOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="card mb-8 overflow-hidden p-5"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Min price ($/hr)</label>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                className="input-field"
                placeholder="0"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Max price ($/hr)</label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="input-field"
                placeholder="Any"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Floor</label>
              <input
                type="number"
                min="0"
                value={floor}
                onChange={(e) => {
                  setFloor(e.target.value);
                  setPage(1);
                }}
                className="input-field"
                placeholder="Any floor"
              />
            </div>
          </div>

          {amenityData?.amenities?.length > 0 && (
            <div className="mt-5">
              <label className="mb-2 block text-sm font-medium">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {amenityData.amenities.map((a) => (
                  <button
                    key={a}
                    onClick={() => toggleAmenity(a)}
                    className={`badge border transition-colors ${
                      amenities.includes(a)
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-brand-400"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="mt-4 flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-600"
            >
              <X className="h-3.5 w-3.5" /> Clear all filters
            </button>
          )}
        </motion.div>
      )}

      {isLoading ? (
        <RoomGridSkeleton count={9} />
      ) : !data?.rooms?.length ? (
        <EmptyState
          icon={Search}
          title="No rooms found"
          description="Try adjusting your search or filters to find more study rooms."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 ${isFetching ? "opacity-60" : ""} transition-opacity`}>
            {data.rooms.map((room, i) => (
              <RoomCard key={room._id} room={room} index={i} />
            ))}
          </div>

          {data.pagination.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                icon={ChevronLeft}
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </Button>
              <span className="text-sm text-gray-500">
                Page {data.pagination.page} of {data.pagination.pages}
              </span>
              <Button
                variant="outline"
                disabled={page >= data.pagination.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Rooms;
