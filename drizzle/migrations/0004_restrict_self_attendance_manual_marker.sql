ALTER POLICY "attendance insert self"
ON public.attendance
WITH CHECK (
  user_id = auth.uid()
  AND COALESCE(perangkat, '') <> 'Input manual oleh admin'
  AND COALESCE(keterangan, '') <> 'Lupa absen — ditambahkan admin'
);