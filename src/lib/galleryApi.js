import { supabase } from '../supabase'

export async function fetchGalleryItems() {
  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

export async function createGalleryItem(item) {
  const { data, error } = await supabase.from('gallery_items').insert(item).select().single()
  if (error) throw error
  return data
}

export async function updateGalleryItem(id, updates) {
  const { data, error } = await supabase
    .from('gallery_items')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteGalleryItem(id) {
  const { error } = await supabase.from('gallery_items').delete().eq('id', id)
  if (error) throw error
}
