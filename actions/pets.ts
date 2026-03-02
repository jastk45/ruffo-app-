"use server";

import { createClient } from "@/lib/supabase/server";
import type { Pet } from "@/lib/types";

export async function getPetsByClient(clientId: string): Promise<Pet[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("pets")
    .select("*")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Pet[];
}

export async function createPet(formData: {
  client_id: string;
  nombre: string;
  especie: string;
  raza?: string;
  notas_comportamiento?: string;
}) {
  const supabase = await createClient();

  const { error } = await supabase.from("pets").insert({
    client_id: formData.client_id,
    nombre: formData.nombre,
    especie: formData.especie,
    raza: formData.raza || null,
    notas_comportamiento: formData.notas_comportamiento || null,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}
