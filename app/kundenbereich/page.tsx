import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default function KundenbereichPage() {
  redirect("https://portal.bss-bestellung.de");
}