import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Ticket {
  id: string;
  artistId: string;
  artist: string;
  date: string;
  time: string;
  venue: string;
  row: string;
  seat: string;
  image: string;
  status: 'active' | 'used' | 'invalid' | 'copy';
}

export interface EventItem {
  id: string;
  artist: string;
  date: string;
  time: string;
  city: string; // CDMX, Monterrey, Guadalajara, Querétaro
  venueId: string;
  venue: string;
  price: number;
  image: string;
  description: string;
  featured: boolean;
  upcoming: boolean;       // Added upcoming flag
  presale: boolean;        // Added presale flag
  presalePrice?: number;   // Added presale discounted price
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  capacity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatar?: string;
  type: 'user' | 'operator' | 'admin';
  tickets: Ticket[];
}

export interface ScanLog {
  id: string;
  ticketId: string;
  eventTitle: string;
  status: 'success' | 'error' | 'duplicate' | 'expired';
  message: string;
  time: string;
}

interface AuthContextType {
  user: User | null;
  events: EventItem[];
  venues: Venue[];
  allUsers: User[];
  scanLogs: ScanLog[];
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string) => void;
  logout: () => void;
  updateProfile: (name: string, email: string, avatar: string) => void;
  
  // CRUD Eventos
  createEvent: (event: Omit<EventItem, 'id'>) => void;
  updateEvent: (id: string, event: Partial<EventItem>) => void;
  deleteEvent: (id: string) => void;

  // CRUD Usuarios
  createUser: (newUser: Omit<User, 'id' | 'tickets'>) => void;
  updateUser: (id: string, updatedUser: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // CRUD Recintos
  createVenue: (venue: Omit<Venue, 'id'>) => void;
  updateVenue: (id: string, venue: Partial<Venue>) => void;
  deleteVenue: (id: string) => void;

  // CRUD Boletos
  addTicket: (ticket: Ticket) => void;
  updateTicket: (id: string, ticket: Partial<Ticket>) => void;
  deleteTicket: (id: string) => void;
  
  // Staff scanning operations
  validateTicketScan: (ticketId: string, eventId: string) => { success: boolean; message: string; status: 'success' | 'error' | 'duplicate' | 'expired' };
  clearScanLogs: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const INITIAL_VENUES: Venue[] = [
  { id: 'v1', name: 'Arena CDMX', address: 'Av. de las Granjas 800, CDMX', capacity: 22000 },
  { id: 'v2', name: 'Foro Sol', address: 'Viaducto Río de la Piedad, CDMX', capacity: 65000 },
  { id: 'v3', name: 'Auditorio Telmex', address: 'Obreros de Cananea 747, Guadalajara, Jal.', capacity: 11500 },
  { id: 'v4', name: 'Arena Monterrey', address: 'Av. Madero 2500, Monterrey, N.L.', capacity: 17500 },
];

const INITIAL_EVENTS: EventItem[] = [
  {
    id: 'e1',
    artist: 'The Midnight',
    date: '15 Jun, 2026',
    time: '20:00',
    city: 'CDMX',
    venueId: 'v1',
    venue: 'Arena CDMX',
    price: 850,
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80',
    description: 'Noche de música electrónica synthwave retro-futurista.',
    featured: true,
    upcoming: false,
    presale: false,
  },
  {
    id: 'e2',
    artist: 'Parcels',
    date: '22 Jun, 2026',
    time: '21:00',
    city: 'Guadalajara',
    venueId: 'v3',
    venue: 'Auditorio Telmex',
    price: 1200,
    image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=80',
    description: 'El mejor funk-pop australiano en directo, con armonías vocales impecables.',
    featured: true,
    upcoming: true,
    presale: true,
    presalePrice: 1000,
  },
  {
    id: 'e3',
    artist: 'RÜFÜS DU SOL',
    date: '03 Jul, 2026',
    time: '19:30',
    city: 'CDMX',
    venueId: 'v2',
    venue: 'Foro Sol',
    price: 1850,
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=80',
    description: 'Una experiencia de dance-alternativo electrónico.',
    featured: true,
    upcoming: true,
    presale: false,
  },
  {
    id: 'e4',
    artist: 'Glass Animals',
    date: '18 Jun, 2026',
    time: '21:00',
    city: 'CDMX',
    venueId: 'v1',
    venue: 'Arena CDMX',
    price: 950,
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
    description: 'Disfruta de los ritmos psicodélicos de indie pop y del aclamado show en vivo.',
    featured: false,
    upcoming: false,
    presale: false,
  },
  {
    id: 'e5',
    artist: 'Tame Impala',
    date: '25 Jul, 2026',
    time: '20:00',
    city: 'Monterrey',
    venueId: 'v4',
    venue: 'Arena Monterrey',
    price: 1450,
    image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=800&q=80',
    description: 'Espectáculo audiovisual alucinante de psicodelia sonora de Kevin Parker.',
    featured: false,
    upcoming: true,
    presale: true,
    presalePrice: 1250,
  },
];

const PREDEFINED_USERS: User[] = [
  {
    id: 'u1',
    name: 'Usuario Demo',
    email: 'usuario@laikaclub.com',
    password: '123456',
    type: 'user',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80',
    tickets: [
      {
        id: 'TKT-1001',
        artistId: 'e1',
        artist: 'The Midnight',
        date: '15 Jun, 2026',
        time: '20:00',
        venue: 'Arena CDMX',
        row: 'D',
        seat: '7',
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80',
        status: 'active',
      },
    ],
  },
  {
    id: 'u2',
    name: 'Operador Staff',
    email: 'operador@laikaclub.com',
    password: '123456',
    type: 'operator',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80',
    tickets: [],
  },
  {
    id: 'u3',
    name: 'Administrador General',
    email: 'admin@laikaclub.com',
    password: '123456',
    type: 'admin',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&q=80',
    tickets: [],
  },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const local = localStorage.getItem('laikaclub_current_user');
    return local ? JSON.parse(local) : null;
  });
  
  const [events, setEvents] = useState<EventItem[]>(() => {
    const local = localStorage.getItem('laikaclub_events');
    return local ? JSON.parse(local) : INITIAL_EVENTS;
  });

  const [venues, setVenues] = useState<Venue[]>(() => {
    const local = localStorage.getItem('laikaclub_venues');
    return local ? JSON.parse(local) : INITIAL_VENUES;
  });

  const [allUsers, setAllUsers] = useState<User[]>(() => {
    const local = localStorage.getItem('laikaclub_users');
    let loadedUsers: User[] = [];
    if (local) {
      try {
        loadedUsers = JSON.parse(local);
      } catch (e) {
        console.error('Failed to parse laikaclub_users', e);
        loadedUsers = [...PREDEFINED_USERS];
      }
    } else {
      loadedUsers = [...PREDEFINED_USERS];
    }

    // Ensure predefined users are always present and have correct credentials/types
    PREDEFINED_USERS.forEach(pre => {
      const idx = loadedUsers.findIndex(u => u.email.toLowerCase() === pre.email.toLowerCase());
      if (idx === -1) {
        loadedUsers.push(pre);
      } else {
        // Enforce correct password and type for predefined users to guarantee quick login works
        loadedUsers[idx] = {
          ...loadedUsers[idx],
          password: pre.password,
          type: pre.type,
          email: pre.email, // normalize case
        };
      }
    });

    return loadedUsers;
  });
  
  const [globalTickets, setGlobalTickets] = useState<Ticket[]>(() => {
    const local = localStorage.getItem('laikaclub_tickets');
    if (local) return JSON.parse(local);
    
    const list: Ticket[] = [];
    PREDEFINED_USERS.forEach(u => {
      list.push(...u.tickets);
    });
    return list;
  });

  const [scanLogs, setScanLogs] = useState<ScanLog[]>(() => {
    const local = localStorage.getItem('laikaclub_scan_logs');
    return local ? JSON.parse(local) : [
      { id: '1', ticketId: 'TKT-1001', eventTitle: 'The Midnight', status: 'success', message: 'Acceso Permitido', time: '20:15' }
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('laikaclub_current_user', user ? JSON.stringify(user) : '');
    } catch (e) {
      console.error('Failed to save current user to localStorage', e);
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('laikaclub_events', JSON.stringify(events));
    } catch (e) {
      console.error('Failed to save events to localStorage', e);
    }
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem('laikaclub_venues', JSON.stringify(venues));
    } catch (e) {
      console.error('Failed to save venues to localStorage', e);
    }
  }, [venues]);

  useEffect(() => {
    try {
      localStorage.setItem('laikaclub_users', JSON.stringify(allUsers));
    } catch (e) {
      console.error('Failed to save users to localStorage', e);
    }
  }, [allUsers]);

  useEffect(() => {
    try {
      localStorage.setItem('laikaclub_tickets', JSON.stringify(globalTickets));
    } catch (e) {
      console.error('Failed to save tickets to localStorage', e);
    }
  }, [globalTickets]);

  useEffect(() => {
    try {
      localStorage.setItem('laikaclub_scan_logs', JSON.stringify(scanLogs));
    } catch (e) {
      console.error('Failed to save scan logs to localStorage', e);
    }
  }, [scanLogs]);

  const login = (email: string, password: string): boolean => {
    const userAccount = allUsers.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (userAccount) {
      setUser(userAccount);
      return true;
    }
    return false;
  };

  const register = (name: string, email: string, password: string) => {
    const newUser: User = {
      id: 'u_' + Date.now().toString(),
      name,
      email,
      password,
      type: 'user',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80',
      tickets: [],
    };
    
    setAllUsers(prev => [...prev, newUser]);
    setUser(newUser);
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = (name: string, email: string, avatar: string) => {
    if (user) {
      const updatedUser = { ...user, name, email, avatar };
      setUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
    }
  };

  // CRUD EVENTOS
  const createEvent = (eventData: Omit<EventItem, 'id'>) => {
    const newEvent: EventItem = {
      ...eventData,
      id: 'e_' + Date.now().toString(),
    };
    setEvents(prev => [...prev, newEvent]);
  };

  const updateEvent = (id: string, updatedFields: Partial<EventItem>) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updatedFields } : e));
    setGlobalTickets(prev => prev.map(t => {
      if (t.artistId === id && updatedFields.artist) {
        return { ...t, artist: updatedFields.artist };
      }
      return t;
    }));
  };

  const deleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  // CRUD USUARIOS
  const createUser = (userData: Omit<User, 'id' | 'tickets'>) => {
    const newUser: User = {
      ...userData,
      id: 'u_' + Date.now().toString(),
      tickets: [],
    };
    setAllUsers(prev => [...prev, newUser]);
  };

  const updateUser = (id: string, updatedFields: Partial<User>) => {
    setAllUsers(prev => prev.map(u => u.id === id ? { ...u, ...updatedFields } : u));
    if (user && user.id === id) {
      setUser(prev => prev ? { ...prev, ...updatedFields } : null);
    }
  };

  const deleteUser = (id: string) => {
    setAllUsers(prev => prev.filter(u => u.id !== id));
    if (user && user.id === id) {
      setUser(null);
    }
  };

  // CRUD RECINTOS
  const createVenue = (venueData: Omit<Venue, 'id'>) => {
    const newVenue: Venue = {
      ...venueData,
      id: 'v_' + Date.now().toString(),
    };
    setVenues(prev => [...prev, newVenue]);
  };

  const updateVenue = (id: string, updatedFields: Partial<Venue>) => {
    setVenues(prev => prev.map(v => v.id === id ? { ...v, ...updatedFields } : v));
    if (updatedFields.name) {
      setEvents(prev => prev.map(e => e.venueId === id ? { ...e, venue: updatedFields.name! } : e));
    }
  };

  const deleteVenue = (id: string) => {
    setVenues(prev => prev.filter(v => v.id !== id));
  };

  // CRUD BOLETOS
  const addTicket = (ticket: Ticket) => {
    setGlobalTickets(prev => [...prev, ticket]);
    if (user) {
      const updatedUser = {
        ...user,
        tickets: [...user.tickets, ticket],
      };
      setUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
    }
  };

  const updateTicket = (id: string, updatedFields: Partial<Ticket>) => {
    setGlobalTickets(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));
    if (user) {
      const updatedTickets = user.tickets.map(t => t.id === id ? { ...t, ...updatedFields } : t);
      const updatedUser = { ...user, tickets: updatedTickets };
      setUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
    }
  };

  const deleteTicket = (id: string) => {
    setGlobalTickets(prev => prev.filter(t => t.id !== id));
    if (user) {
      const updatedTickets = user.tickets.filter(t => t.id !== id);
      const updatedUser = { ...user, tickets: updatedTickets };
      setUser(updatedUser);
      setAllUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
    }
  };

  // STAFF VERIFICATION
  const validateTicketScan = (ticketId: string, eventId: string): { success: boolean; message: string; status: 'success' | 'error' | 'duplicate' | 'expired' } => {
    const targetEvent = events.find(e => e.id === eventId);
    const eventName = targetEvent ? targetEvent.artist : 'Evento Desconocido';
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

    const foundGlobalTicket = globalTickets.find(t => t.id === ticketId);

    if (!foundGlobalTicket) {
      const result = { success: false, message: 'Boleto no registrado en el sistema', status: 'error' as const };
      setScanLogs(prev => [
        { id: Date.now().toString(), ticketId, eventTitle: eventName, status: 'error', message: result.message, time: timeString },
        ...prev
      ]);
      return result;
    }

    if (foundGlobalTicket.artistId !== eventId) {
      const result = { success: false, message: 'Boleto pertenece a otro evento', status: 'error' as const };
      setScanLogs(prev => [
        { id: Date.now().toString(), ticketId, eventTitle: eventName, status: 'error', message: result.message, time: timeString },
        ...prev
      ]);
      return result;
    }

    if (foundGlobalTicket.status === 'used') {
      const result = { success: false, message: 'Boleto ya fue canjeado (Copia detectada)', status: 'duplicate' as const };
      setScanLogs(prev => [
        { id: Date.now().toString(), ticketId, eventTitle: eventName, status: 'duplicate', message: result.message, time: timeString },
        ...prev
      ]);
      return result;
    }

    if (foundGlobalTicket.status === 'invalid') {
      const result = { success: false, message: 'Boleto cancelado / inválido', status: 'error' as const };
      setScanLogs(prev => [
        { id: Date.now().toString(), ticketId, eventTitle: eventName, status: 'error', message: result.message, time: timeString },
        ...prev
      ]);
      return result;
    }

    updateTicket(ticketId, { status: 'used' });

    const result = { success: true, message: 'Boleto verificado y canjeado con éxito', status: 'success' as const };
    setScanLogs(prev => [
      { id: Date.now().toString(), ticketId, eventTitle: eventName, status: 'success', message: result.message, time: timeString },
      ...prev
    ]);

    return result;
  };

  const clearScanLogs = () => {
    setScanLogs([]);
  };

  useEffect(() => {
    if (user) {
      const freshUser = allUsers.find(u => u.id === user.id);
      if (freshUser) {
        const userTickets = globalTickets.filter(t => 
          freshUser.tickets.some(ft => ft.id === t.id) || t.id.startsWith('TKT-')
        );
        if (JSON.stringify(user.tickets) !== JSON.stringify(userTickets)) {
          setUser({ ...freshUser, tickets: userTickets });
        }
      }
    }
  }, [globalTickets, allUsers, user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        events,
        venues,
        allUsers,
        scanLogs,
        login,
        register,
        logout,
        updateProfile,
        createEvent,
        updateEvent,
        deleteEvent,
        createUser,
        updateUser,
        deleteUser,
        createVenue,
        updateVenue,
        deleteVenue,
        addTicket,
        updateTicket,
        deleteTicket,
        validateTicketScan,
        clearScanLogs,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
