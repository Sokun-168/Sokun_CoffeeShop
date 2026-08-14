import { supabase } from '../supabase'

// --- Contact messages -------------------------------------------------------

export async function submitContactMessage({ name, email, message }) {
  const { data, error } = await supabase
    .from('contact_messages')
    .insert({ name, email, message })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchContactMessages() {
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function deleteContactMessage(id) {
  const { error } = await supabase.from('contact_messages').delete().eq('id', id)
  if (error) throw error
}

// --- Reservations -----------------------------------------------------------

export async function submitReservation({ name, email, date, time, guests }) {
  const { data, error } = await supabase
    .from('reservations')
    .insert({ name, email, reservation_date: date, reservation_time: time, guests })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchReservations() {
  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function updateReservationStatus(id, status) {
  const { data, error } = await supabase
    .from('reservations')
    .update({ status })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteReservation(id) {
  const { error } = await supabase.from('reservations').delete().eq('id', id)
  if (error) throw error
}

// --- Reviews ----------------------------------------------------------------

export async function submitReview({ name, rating, text }) {
  const { data, error } = await supabase
    .from('reviews')
    .insert({ name, rating, text })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchReviews() {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function deleteReview(id) {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}
