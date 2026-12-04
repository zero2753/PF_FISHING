export type CatchPhoto = {
  id: number;
  url: string;
  thumbUrl: string;
  uploaded_at: string; // 'YYYY-MM-DD HH:MM:SS'
};

export type CatchItem = {
  id: number;
  caught_at: string; // 'YYYY-MM-DD'
  location: string | null;
  length_cm: number | null;
  memo: string | null;
  created_at: string;
  species_id: number | null;
  species_name: string | null;
  species_min_length_cm: number | null;
  photos: CatchPhoto[];
  species_length_type: string | null;
  species_closed_start: string | null;
  species_closed_end: string | null;
  area_id: number | null;
  area_name: string | null;
};

export type Area = {
  id: number;
  name: string;
  south: number;
  west: number;
  north: number;
  east: number;
  catch_count: number;
  last_caught_at: string | null;
  max_length_cm: number | null;
};

export type SpeciesOption = { id: number; name: string };

export type AreaDetail = {
  id: number;
  name: string;
  total: number;
  last_caught_at: string | null;
  max_length_cm: number | null;
  species: { name: string; count: number }[];
};
