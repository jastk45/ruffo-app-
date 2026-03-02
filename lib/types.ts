export interface Client {
  id: string;
  nombre_completo: string;
  telefono: string;
  email: string | null;
  notas: string | null;
  created_at: string;
}

export interface ClientWithPetCount extends Client {
  pet_count: number;
}

export interface Pet {
  id: string;
  client_id: string;
  nombre: string;
  especie: "canino" | "felino" | "otro";
  raza: string | null;
  notas_comportamiento: string | null;
  created_at: string;
}
