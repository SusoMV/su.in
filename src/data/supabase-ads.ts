import { supabase } from "@/integrations/supabase/client";
import { AdItem, AdImage, PisoId } from "./types";

export async function getSupabaseAds(propertyId: string): Promise<AdItem[]> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('property_id', propertyId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching ads:', error);
    return [];
  }

  return data.map(listing => ({
    id: listing.id,
    pisoId: propertyId as PisoId,
    titulo: listing.titulo,
    portal: listing.portal,
    prezo: Number(listing.prezo_publicado),
    urlOuDescricion: listing.url || '',
    images: [], // Will be implemented with storage
    createdAt: listing.created_at
  }));
}

export async function addSupabaseAd(propertyId: string, ad: Omit<AdItem, "id" | "pisoId" | "createdAt">): Promise<AdItem> {
  const { data, error } = await supabase
    .from('listings')
    .insert({
      property_id: propertyId,
      titulo: ad.titulo,
      portal: ad.portal,
      prezo_publicado: ad.prezo,
      url: ad.urlOuDescricion,
      estado: 'Publicado',
      visitas: 0
    })
    .select()
    .single();

  if (error) {
    console.error('Error adding ad:', error);
    throw error;
  }

  return {
    id: data.id,
    pisoId: propertyId as PisoId,
    titulo: data.titulo,
    portal: data.portal,
    prezo: Number(data.prezo_publicado),
    urlOuDescricion: data.url || '',
    images: ad.images,
    createdAt: data.created_at
  };
}

export async function updateSupabaseAd(adId: string, updates: Partial<Pick<AdItem, 'titulo' | 'portal' | 'prezo' | 'urlOuDescricion' | 'images'>>): Promise<void> {
  const updateData: any = {};
  
  if (updates.titulo !== undefined) updateData.titulo = updates.titulo;
  if (updates.portal !== undefined) updateData.portal = updates.portal;
  if (updates.prezo !== undefined) updateData.prezo_publicado = updates.prezo;
  if (updates.urlOuDescricion !== undefined) updateData.url = updates.urlOuDescricion;

  const { error } = await supabase
    .from('listings')
    .update(updateData)
    .eq('id', adId);

  if (error) {
    console.error('Error updating ad:', error);
    throw error;
  }
}

export async function deleteSupabaseAd(adId: string): Promise<void> {
  const { error } = await supabase
    .from('listings')
    .delete()
    .eq('id', adId);

  if (error) {
    console.error('Error deleting ad:', error);
    throw error;
  }
}