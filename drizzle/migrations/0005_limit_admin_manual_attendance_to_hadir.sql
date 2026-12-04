ALTER POLICY "attendance admin manual insert"
ON public.attendance
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXTRACT(ISODOW FROM tanggal) BETWEEN 1 AND 4
  AND NOT EXISTS (
    SELECT 1
    FROM public.holidays AS h
    WHERE h.tanggal = attendance.tanggal
  )
  AND status = 'hadir'::public.attendance_status
  AND keterangan = 'Lupa absen — ditambahkan admin'
  AND perangkat = 'Input manual oleh admin'
);