"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod/v4";
import { zodResolver } from "@hookform/resolvers/zod";
import { createPet } from "@/actions/pets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";

const petSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio"),
  especie: z.enum(["canino", "felino", "otro"], {
    message: "Selecciona una especie",
  }),
  raza: z.string().optional(),
  notas_comportamiento: z.string().optional(),
});

type PetFormValues = z.infer<typeof petSchema>;

interface PetFormProps {
  clientId: string;
}

export function PetForm({ clientId }: PetFormProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const form = useForm<PetFormValues>({
    resolver: zodResolver(petSchema),
    defaultValues: {
      nombre: "",
      especie: undefined,
      raza: "",
      notas_comportamiento: "",
    },
  });

  async function onSubmit(values: PetFormValues) {
    setLoading(true);
    const result = await createPet({
      client_id: clientId,
      nombre: values.nombre,
      especie: values.especie,
      raza: values.raza || undefined,
      notas_comportamiento: values.notas_comportamiento || undefined,
    });
    if (result?.error) {
      toast.error(result.error);
      setLoading(false);
      return;
    }
    router.push(`/clientes/${clientId}`);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="nombre"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre de la mascota *</FormLabel>
              <FormControl>
                <Input placeholder="Firulais" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="especie"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Especie *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar especie" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="canino">Canino</SelectItem>
                  <SelectItem value="felino">Felino</SelectItem>
                  <SelectItem value="otro">Otro</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="raza"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Raza</FormLabel>
              <FormControl>
                <Input placeholder="Golden Retriever" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="notas_comportamiento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas de comportamiento</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Comportamiento durante el baño, alergias, etc..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando..." : "Guardar mascota"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(`/clientes/${clientId}`)}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </Form>
  );
}
