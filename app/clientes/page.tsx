import { getClients } from "@/actions/clients";
import { ClientsTable } from "@/components/clientes/clients-table";

export default async function ClientesPage() {
  const clients = await getClients();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Clientes</h1>
      <ClientsTable clients={clients} />
    </div>
  );
}
