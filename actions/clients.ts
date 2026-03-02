"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Client, ClientWithPetCount } from "@/lib/types";

export async function getClients(): Promise<ClientWithPetCount[]> {
  const supabase = await createClient();

  const { data: clients, error } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  // Get pet counts for each client
  const { data: petCounts, error: petError } = await supabase
    .from("pets")
    .select("client_id");

  if (petError) {
    throw new Error(petError.message);
  }

  const countMap: Record<string, number> = {};
  petCounts?.forEach((pet) => {
    countMap[pet.client_id] = (countMap[pet.client_id] || 0) + 1;
  });

  return (clients as Client[]).map((client) => ({
    ...client,
    pet_count: countMap[client.id] || 0,
  }));
}

export async function getClientById(id: string): Promise<Client | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return null;
  }

  return data as Client;
}

export async function createClientAction(formData: {
  nombre_completo: string;
  telefono: string;
  email?: string;
  notas?: string;
}) {
  const supabase = await createClient();

  const { error } = await supabase.from("clients").insert({
    nombre_completo: formData.nombre_completo,
    telefono: formData.telefono,
    email: formData.email || null,
    notas: formData.notas || null,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}
