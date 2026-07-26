import { useEffect } from "react";

export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | StudyNook` : "StudyNook — Study Room Booking";
  }, [title]);
};
