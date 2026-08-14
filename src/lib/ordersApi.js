import { supabase } from '../supabase'

// CREATE — place a new order for the current user with the given cart items.
// cartItems: [{ id (menu_item_id), name, price, qty }]
export async function placeOrder(userId, cartItems) {
  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0)

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({ user_id: userId, total, status: 'pending' })
    .select()
    .single()
  if (orderError) throw orderError

  const rows = cartItems.map((item) => ({
    order_id: order.id,
    menu_item_id: item.id,
    name: item.name,
    price: item.price,
    quantity: item.qty,
  }))

  const { error: itemsError } = await supabase.from('order_items').insert(rows)
  if (itemsError) throw itemsError

  return order
}

// READ — the current user's own order history, most recent first, each with
// its line items attached. Filtered explicitly by user_id (not just RLS) so
// that admin accounts — which have a broader "view all orders" RLS policy
// for future admin tooling — still only see THEIR OWN orders here.
export async function fetchMyOrders(userId) {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// UPDATE — set an order's status (pending / completed / cancelled).
export async function updateOrderStatus(orderId, status) {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select()
    .single()
  if (error) throw error
  return data
}

// UPDATE — cancel a pending order. Kept as a small wrapper since it's the
// one status change a regular customer can make themselves.
export async function cancelOrder(orderId) {
  return updateOrderStatus(orderId, 'cancelled')
}

// DELETE — remove an order (and its items, via cascade) entirely.
export async function deleteOrder(orderId) {
  const { error } = await supabase.from('orders').delete().eq('id', orderId)
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Admin-only helpers (require RLS "Admins can ..." policies from
// orders_schema.sql — the calls simply fail with a permissions error for
// non-admin accounts, same as any other admin action in this app).
// ---------------------------------------------------------------------------

// READ (admin) — every customer's orders, most recent first.
export async function fetchAllOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// READ (admin) — profile info (name/email) for a set of user ids, so the
// admin Orders tab can show who placed each order. Returned as a map keyed
// by user id for easy lookup.
export async function fetchProfilesByIds(userIds) {
  const uniqueIds = [...new Set(userIds)]
  if (uniqueIds.length === 0) return {}
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, email')
    .in('id', uniqueIds)
  if (error) throw error
  return Object.fromEntries(data.map((p) => [p.id, p]))
}
