export function formatSize(bytes: number | null) {
  if (bytes === null || !Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes === 0) return "0 o";

  const units = ["o", "Ko", "Mo", "Go"];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / 1024 ** unitIndex;
  const formatted =
    unitIndex === 0
      ? Math.round(value).toString()
      : value.toFixed(value < 10 ? 1 : 0).replace(/\.0$/, "");

  return `${formatted} ${units[unitIndex]}`;
}