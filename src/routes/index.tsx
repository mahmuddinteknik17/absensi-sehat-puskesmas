import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "SIPASTI — UPT Puskesmas Pasar Sabtu" },
      {
        name: "description",
        content: "Sistem informasi absensi apel pegawai UPT Puskesmas Pasar Sabtu.",
      },
      { property: "og:title", content: "SIPASTI — UPT Puskesmas Pasar Sabtu" },
      {
        property: "og:description",
        content: "Sistem informasi absensi apel pegawai UPT Puskesmas Pasar Sabtu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard" });
    throw redirect({ to: "/auth" });
  },
  component: Splash,
});

function Splash() {
  const [_, set] = useState(0);
  useEffect(() => {
    set(1);
  }, []);
  return (
    <div className="grid min-h-screen place-items-center bg-primary-soft">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
