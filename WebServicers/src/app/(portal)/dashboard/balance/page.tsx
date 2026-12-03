import { requireUser, listMovements, getBalanceCents, listEnabledGateways } from "@/server/dashboard/data";
import { BalancePage } from "./_components/BalancePage";

export const dynamic = "force-dynamic";

export default async function PortalBalancePage() {
  const user = await requireUser();
  const [balanceCents, movements, gateways] = await Promise.all([
    getBalanceCents(user.id, "USD"),
    listMovements(user.id, "USD", 100),
    listEnabledGateways(),
  ]);
  return <BalancePage balanceCents={balanceCents} movements={movements} gateways={gateways} />;
}