import { requirePageAdmin } from "@/lib/session";

export default async function DashboardPage() {
  await requirePageAdmin("/dashboard");
  
}