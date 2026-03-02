import { notFound } from "next/navigation";
import Link from "next/link";
import { getClientById } from "@/actions/clients";
import { getPetsByClient } from "@/actions/pets";
import { PetsList } from "@/components/mascotas/pets-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await getClientById(id);

  if (!client) {
    notFound();
  }

  const pets = await getPetsByClient(id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/clientes">← Volver</Link>
        </Button>
        <h1 className="text-3xl font-bold">{client.nombre_completo}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Datos del cliente</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p>
            <span className="font-medium">Teléfono:</span> {client.telefono}
          </p>
          {client.email && (
            <p>
              <span className="font-medium">Email:</span> {client.email}
            </p>
          )}
          {client.notas && (
            <p>
              <span className="font-medium">Notas:</span> {client.notas}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Registrado el{" "}
            {new Date(client.created_at).toLocaleDateString("es-AR")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Mascotas</CardTitle>
              <CardDescription>
                {pets.length === 0
                  ? "Este cliente no tiene mascotas registradas."
                  : `${pets.length} mascota${pets.length > 1 ? "s" : ""} registrada${pets.length > 1 ? "s" : ""}`}
              </CardDescription>
            </div>
            <Button asChild>
              <Link href={`/clientes/${id}/nueva-mascota`}>
                Agregar mascota
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <PetsList pets={pets} />
        </CardContent>
      </Card>
    </div>
  );
}
