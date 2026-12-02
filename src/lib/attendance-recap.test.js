import { describe, expect, it } from "bun:test";
import {
  canRecordManualApelAttendance,
  hasPeriodOnDate,
  getRecapStatusCode,
} from "./attendance-recap";

describe("Tugas Luar attendance recap", () => {
  it("recognizes each date inside a recorded Tugas Luar period", () => {
    const periods = [
      {
        user_id: "pegawai-1",
        tanggal_mulai: "2026-11-09",
        tanggal_selesai: "2026-11-12",
        jenis: "tugas_luar",
      },
    ];

    expect(hasPeriodOnDate(periods, "pegawai-1", "2026-11-10", "tugas_luar")).toBe(true);
    expect(hasPeriodOnDate(periods, "pegawai-1", "2026-11-13", "tugas_luar")).toBe(false);
    expect(hasPeriodOnDate(periods, "pegawai-2", "2026-11-10", "tugas_luar")).toBe(false);
  });

  it("exports Tugas Luar with the TL status code", () => {
    expect(getRecapStatusCode("tugas_luar")).toBe("TL");
  });
});

describe("manual attendance recap", () => {
  it("exports a manually recorded presence with the H status code", () => {
    expect(getRecapStatusCode("hadir")).toBe("H");
  });

  it("allows a scheduled Tuesday that is not a holiday", () => {
    expect(canRecordManualApelAttendance("2026-12-01", "2026-12-01", [])).toBe(true);
  });

  it("rejects Friday, admin holidays, and future dates", () => {
    expect(canRecordManualApelAttendance("2026-12-04", "2026-12-07", [])).toBe(false);
    expect(canRecordManualApelAttendance("2026-12-01", "2026-12-07", ["2026-12-01"])).toBe(false);
    expect(canRecordManualApelAttendance("2026-12-02", "2026-12-01", [])).toBe(false);
  });
});