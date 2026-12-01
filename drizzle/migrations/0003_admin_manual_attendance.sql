CREATE UNIQUE INDEX IF NOT EXISTS attendance_one_per_user_per_day ON public.attendance (user_id, tanggal);

CREATE POLICY "attendance admin manual insert"
ON public.attendance
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXTRACT(ISODOW FROM tanggal) BETWEEN 1 AND 4
  AND NOT EXISTS (
    SELECT 1
    FROM public.holidays AS h
    WHERE h.tanggal = attendance.tanggal
  )
);