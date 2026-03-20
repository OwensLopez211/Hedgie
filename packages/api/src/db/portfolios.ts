import { supabase } from './supabase';
import { Manager, Holding } from '../types';

export async function getAllManagers(): Promise<Manager[]> {
  const { data, error } = await supabase
    .from('managers')
    .select('*')
    .order('name');

  if (error) throw error;
  return data || [];
}

export async function getManagerById(id: string): Promise<Manager | null> {
  const { data, error } = await supabase
    .from('managers')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function getHoldingsByManager(managerId: string): Promise<Holding[]> {
  const { data, error } = await supabase
    .from('holdings')
    .select('*')
    .eq('manager_id', managerId)
    .order('weight_percent', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function upsertManager(manager: Omit<Manager, 'id' | 'created_at'>): Promise<Manager> {
  const { data, error } = await supabase
    .from('managers')
    .upsert(manager, { onConflict: 'name' })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function upsertHoldings(
  managerId: string,
  holdings: Omit<Holding, 'id' | 'manager_id' | 'created_at'>[]
): Promise<void> {
  // Delete existing holdings for this manager
  await supabase
    .from('holdings')
    .delete()
    .eq('manager_id', managerId);

  // Insert new holdings
  const holdingsWithManager = holdings.map(h => ({
    ...h,
    manager_id: managerId
  }));

  const { error } = await supabase
    .from('holdings')
    .insert(holdingsWithManager);

  if (error) throw error;
}
