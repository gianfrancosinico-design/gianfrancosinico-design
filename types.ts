export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export type CellulaOption = 'Wecare06' | 'Wecare25' | 'Wecare31' | 'Wecare32' | 'Wecare44';

export interface User {
  email: string;
  name: string;
  role: UserRole;
  password?: string; // In a real app, this would be hashed or handled by auth provider
  active: boolean;
}

export interface TicketRecord {
  id: string;
  cellula: CellulaOption;
  provenienza: CellulaOption;
  cliente: string;
  telefono: string;
  codiceFiscale: string;
  createdAt: string; // ISO String
  createdBy: string; // User email/name
  
  // Admin editable fields
  esito?: 'OK' | 'KO' | '';
  plico?: string; // Changed to string for notes
}

export interface AuthState {
  isAuthenticated: boolean;
  currentUser: User | null;
}