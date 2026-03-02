import { notFound } from "next/navigation";
import Link from "next/link";
import { getClientById } from "@/actions/clients";
import { PetForm } from "@/components/mascotas/pet-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function NuevaMascotaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await getClientById(id);

  if (!client) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Button variant="outline" size="sm" asChild>
        <Link href={`/clientes/${id}`}>← Volver al cliente</Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Nueva mascota</CardTitle>
          <CardDescription>
            Registrar una mascota para {client.nombre_completo}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PetForm clientId={id} />
        </CardContent>
      </Card>
    </div>
  );
}
