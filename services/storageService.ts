import { TicketRecord, User } from '../types';
import { supabase } from './supabaseClient';

// Helper per mappare i campi dal DB (snake_case) al Frontend (camelCase)
const mapRecordFromDB = (row: any): TicketRecord => ({
  id: row.id,
  cellula: row.cellula,
  provenienza: row.provenienza,
  cliente: row.cliente,
  telefono: row.telefono,
  codiceFiscale: row.codice_fiscale,
  createdAt: row.created_at,
  createdBy: row.created_by,
  esito: row.esito || '',
  plico: row.plico || ''
});

// Non serve più inizializzare lo storage locale, i dati sono nel DB.
export const initializeStorage = () => {
  // No-op
};

// --- USERS ---

export const getUsers = async (): Promise<User[]> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('name');
  
  if (error) {
    console.error('Error fetching users:', error);
    return [];
  }
  return data as User[];
};

export const saveUser = async (user: User): Promise<boolean> => {
  // Upsert gestisce sia insert che update basandosi sulla primary key (email)
  const { error } = await supabase
    .from('users')
    .upsert(user);
    
  if (error) {
    console.error('Error saving user:', error);
    return false;
  }
  return true;
};

export const deleteUser = async (email: string): Promise<boolean> => {
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('email', email);
    
  if (error) {
    console.error('Error deleting user:', error);
    return false;
  }
  return true;
};

// --- RECORDS (TICKETS) ---

export const getRecords = async (): Promise<TicketRecord[]> => {
  const { data, error } = await supabase
    .from('tickets')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching records:', error);
    return [];
  }

  return data.map(mapRecordFromDB);
};

export const addRecord = async (record: TicketRecord): Promise<boolean> => {
  // Mappiamo i campi camelCase ai campi snake_case del DB
  const dbRecord = {
    // id generato automaticamente dal DB se omesso, ma qui lo passiamo se uuidv4 è usato
    // Se il DB ha id uuid default, possiamo omettere id se uuidv4 non è essenziale lato client prima del save.
    // Tuttavia UserPanel genera un ID. Usiamolo.
    id: record.id, 
    cellula: record.cellula,
    provenienza: record.provenienza,
    cliente: record.cliente,
    telefono: record.telefono,
    codice_fiscale: record.codiceFiscale,
    created_by: record.createdBy,
    created_at: record.createdAt,
    esito: record.esito,
    plico: record.plico
  };

  const { error } = await supabase
    .from('tickets')
    .insert(dbRecord);

  if (error) {
    console.error('Error adding record:', error);
    return false;
  }
  return true;
};

export const updateRecord = async (id: string, updates: Partial<TicketRecord>): Promise<boolean> => {
  // Mappiamo solo i campi che possono essere aggiornati (esito, plico)
  const dbUpdates: any = {};
  if (updates.esito !== undefined) dbUpdates.esito = updates.esito;
  if (updates.plico !== undefined) dbUpdates.plico = updates.plico;

  const { error } = await supabase
    .from('tickets')
    .update(dbUpdates)
    .eq('id', id);

  if (error) {
    console.error('Error updating record:', error);
    return false;
  }
  return true;
};
