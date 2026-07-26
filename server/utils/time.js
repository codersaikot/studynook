export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const calcHours = (startTime, endTime) => {
  const diff = toMinutes(endTime) - toMinutes(startTime);
  return Math.round((diff / 60) * 100) / 100;
};

export const isValidTimeRange = (startTime, endTime) => {
  return toMinutes(endTime) > toMinutes(startTime);
};
