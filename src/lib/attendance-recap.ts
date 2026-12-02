export type RecapCellKind =
  | "hadir"
  | "terlambat"
  | "sakit"
  | "izin"
  | "tugas_luar"
  | "bidan_desa"
  | "cuti"
  | "alpha"
  | "libur"
  | "empty";

export type LeavePeriod = {
  user_id: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  jenis: string;
};

export function isApelScheduleDate(isoDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const weekday = date.getDay();
  return weekday >= 1 && weekday <= 4;
}

export function canRecordManualApelAttendance(
  isoDate: string,
  today: string,
  holidayDates: readonly string[],
): boolean {
  return isApelScheduleDate(isoDate) && isoDate <= today && !holidayDates.includes(isoDate);
}

export function hasPeriodOnDate(
  periods: readonly LeavePeriod[],
  userId: string,
  isoDate: string,
  jenis: "cuti" | "sakit" | "tugas_luar",
): boolean {
  return periods.some(
    (item) =>
      item.user_id === userId &&
      item.tanggal_mulai <= isoDate &&
      item.tanggal_selesai >= isoDate &&
      item.jenis === jenis,
  );
}

export function getRecapStatusCode(kind: RecapCellKind): string {
  switch (kind) {
    case "hadir": return "H";
    case "terlambat": return "T";
    case "sakit": return "S";
    case "izin": return "I";
    case "tugas_luar": return "TL";
    case "bidan_desa": return "BD";
    case "cuti": return "CT";
    case "alpha": return "A";
    case "libur": return "L";
    default: return "";
  }
}