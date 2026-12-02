import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { toast } from "sonner";
import { CalendarPlus, Loader2, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  canRecordManualApelAttendance,
  getRecapStatusCode,
  isApelScheduleDate,
} from "@/lib/attendance-recap";

export const Route = createFileRoute("/_authenticated/lupa-absen")({
  component: LupaAbsenPage,
  head: () => ({
    meta: [
      { title: "Lupa Absen — SIPASTI" },
      {
        name: "description",
        content: "Catat absensi hadir manual untuk pegawai yang terlupa melakukan absensi apel.",
      },
      { property: "og:title", content: "Lupa Absen — SIPASTI" },
      {
        property: "og:description",
        content: "Pencatatan absensi manual pegawai pada sistem SIPASTI.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function LupaAbsenPage() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const [tanggal, setTanggal] = useState(today);
  const [pegawaiId, setPegawaiId] = useState("");
  const isAdmin = user.role === "admin";

  const { data: pegawai, isLoading: isLoadingPegawai } = useQuery({
    queryKey: ["lupa-absen-pegawai"],
    enabled: isAdmin && !user.loading,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id,nama,nip").order("nama");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: attendance, isLoading: isLoadingAttendance } = useQuery({
    queryKey: ["lupa-absen-attendance", tanggal],
    enabled: isAdmin && !user.loading && !!tanggal,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("attendance")
        .select("user_id,status")
        .eq("tanggal", tanggal);
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: holiday } = useQuery({
    queryKey: ["lupa-absen-holiday", tanggal],
    enabled: isAdmin && !user.loading && !!tanggal,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("holidays")
        .select("nama")
        .eq("tanggal", tanggal)
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const profileById = useMemo(
    () => new Map((pegawai ?? []).map((person) => [person.id, person])),
    [pegawai],
  );
  const recordedIds = useMemo(
    () => new Set((attendance ?? []).map((record) => record.user_id)),
    [attendance],
  );
  const eligiblePegawai = useMemo(
    () => (pegawai ?? []).filter((person) => !recordedIds.has(person.id)),
    [pegawai, recordedIds],
  );

  const selectedDate = parseISO(tanggal);
  const isValidDate = !Number.isNaN(selectedDate.getTime());
  const isApelDate = isValidDate && isApelScheduleDate(tanggal);
  const isFutureDate = tanggal > today;
  const isManualDateAllowed = canRecordManualApelAttendance(
    tanggal,
    today,
    holiday ? [tanggal] : [],
  );
  const blockedReason = !isApelDate
    ? "Absensi apel hanya dijadwalkan pada hari Senin sampai Kamis."
    : isFutureDate
      ? "Tanggal yang dipilih tidak boleh berada di masa depan."
      : holiday
        ? `Tanggal ini merupakan hari libur${holiday.nama ? `: ${holiday.nama}` : ""}. Absensi tidak dapat ditambahkan.`
        : null;

  const save = useMutation({
    mutationFn: async () => {
      if (!isAdmin) throw new Error("Menu ini hanya dapat digunakan oleh admin.");
      if (!pegawaiId || blockedReason || !isManualDateAllowed || recordedIds.has(pegawaiId)) {
        throw new Error("Pilih tanggal dan pegawai yang belum memiliki catatan absensi.");
      }

      const { error } = await supabase.from("attendance").insert({
        user_id: pegawaiId,
        tanggal,
        jam: new Date(`${tanggal}T07:00:00`).toISOString(),
        status: "hadir",
        latitude: null,
        longitude: null,
        akurasi: null,
        jarak_meter: null,
        perangkat: "Input manual oleh admin",
        keterangan: "Lupa absen — ditambahkan admin",
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      const selectedPerson = profileById.get(pegawaiId);
      toast.success(`Absensi hadir ${selectedPerson?.nama ?? "pegawai"} berhasil dicatat.`);
      setPegawaiId("");
      await queryClient.invalidateQueries();
    },
    onError: (error) => {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined;
      toast.error(
        code === "23505"
          ? "Absensi pegawai pada tanggal tersebut sudah tercatat."
          : error instanceof Error
            ? error.message
            : "Gagal mencatat absensi manual.",
      );
    },
  });

  if (user.loading) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex items-start gap-3 border border-border bg-card p-5 text-foreground">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
        <div>
          <h1 className="font-semibold">Menu khusus admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Anda tidak memiliki akses untuk mencatat absensi manual.
          </p>
        </div>
      </div>
    );
  }

  const dateLabel = isValidDate
    ? format(selectedDate, "EEEE, d MMMM yyyy", { locale: idLocale })
    : "Tanggal tidak valid";
  const isLoading = isLoadingPegawai || isLoadingAttendance;
  const canSave =
    !isLoading &&
    !save.isPending &&
    !blockedReason &&
    isManualDateAllowed &&
    !!pegawaiId &&
    eligiblePegawai.some((person) => person.id === pegawaiId);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-foreground">Lupa Absen</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Catat kehadiran pegawai yang terlupa melakukan absensi apel.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
        <section className="space-y-5 border border-border bg-card p-5">
          <div>
            <h2 className="font-semibold text-foreground">Tambah catatan hadir</h2>
            <p className="mt-1 text-sm text-muted-foreground">{dateLabel}</p>
          </div>

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              save.mutate();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium" htmlFor="lupa-absen-tanggal">
                Tanggal
                <Input
                  id="lupa-absen-tanggal"
                  type="date"
                  value={tanggal}
                  max={today}
                  onChange={(event) => {
                    setTanggal(event.target.value);
                    setPegawaiId("");
                  }}
                />
              </label>

              <label className="block space-y-1.5 text-sm font-medium" htmlFor="lupa-absen-pegawai">
                Pegawai
                <Select value={pegawaiId} onValueChange={setPegawaiId} disabled={isLoading || !!blockedReason}>
                  <SelectTrigger id="lupa-absen-pegawai" aria-label="Pilih pegawai">
                    <SelectValue placeholder="Pilih pegawai" />
                  </SelectTrigger>
                  <SelectContent>
                    {eligiblePegawai.map((person) => (
                      <SelectItem key={person.id} value={person.id}>
                        {person.nama} · {person.nip}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            </div>

            {blockedReason && (
              <p className="border-l-2 border-destructive px-3 py-2 text-sm text-destructive">
                {blockedReason}
              </p>
            )}

            {!blockedReason && !isLoading && eligiblePegawai.length === 0 && (
              <p className="border-l-2 border-primary px-3 py-2 text-sm text-muted-foreground">
                Semua pegawai sudah memiliki catatan absensi pada tanggal ini.
              </p>
            )}

            <Button type="submit" disabled={!canSave}>
              {save.isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <CalendarPlus />
              )}
              Simpan sebagai Hadir / H
            </Button>
          </form>
        </section>

        <section className="space-y-3 border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-semibold text-foreground">Sudah tercatat</h2>
            <span className="text-sm tabular-nums text-muted-foreground">
              {attendance?.length ?? 0} pegawai
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{dateLabel}</p>

          {isLoadingAttendance ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Memuat catatan…
            </div>
          ) : (attendance ?? []).length === 0 ? (
            <p className="py-3 text-sm text-muted-foreground">Belum ada catatan absensi pada tanggal ini.</p>
          ) : (
            <ul className="divide-y divide-border">
              {(attendance ?? []).map((record) => {
                const person = profileById.get(record.user_id);
                return (
                  <li key={record.user_id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <span className="min-w-0 truncate font-medium text-foreground">
                      {person?.nama ?? "Pegawai"}
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      {record.status === "hadir"
                        ? `Hadir / ${getRecapStatusCode("hadir")}`
                        : record.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}