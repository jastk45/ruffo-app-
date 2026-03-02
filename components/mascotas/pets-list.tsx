import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Pet } from "@/lib/types";

const especieLabels: Record<string, string> = {
  canino: "Canino",
  felino: "Felino",
  otro: "Otro",
};

interface PetsListProps {
  pets: Pet[];
}

export function PetsList({ pets }: PetsListProps) {
  if (pets.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No hay mascotas registradas aún.
      </p>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Especie</TableHead>
            <TableHead>Raza</TableHead>
            <TableHead>Notas de comportamiento</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pets.map((pet) => (
            <TableRow key={pet.id}>
              <TableCell className="font-medium">{pet.nombre}</TableCell>
              <TableCell>{especieLabels[pet.especie] || pet.especie}</TableCell>
              <TableCell>{pet.raza || "—"}</TableCell>
              <TableCell>{pet.notas_comportamiento || "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
