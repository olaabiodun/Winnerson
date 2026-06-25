import { UserRole } from '@/constants/theme';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────
export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  restaurantId: string;   // MongoDB _id of the restaurant
  restaurant: string;     // display name
  image?: any;
}

export interface Order {
  id: string;
  _id?: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'on-the-way' | 'delivered' | 'completed' | 'cancelled';
  createdAt: Date;
  restaurant: any; // populated object with name, image
  address: string;
}

export interface BusRoute {
  id: string;
  driver: {
    _id: string;
    name: string;
  };
  driverName: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  date: string;
  price: number;
  seats: number;
  seatsLeft: number;
  busType: string;
  amenities?: string[];
  vehicle?: {
    model: string;
    plate: string;
  };
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  rating: number;
  reviews?: number;
  duration: string;
}

export interface Ticket {
  id: string;
  route: BusRoute;
  seatNumber: number;
  status: 'active' | 'used' | 'cancelled';
  purchasedAt: Date;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  available: boolean;
  image?: any;
  calories?: number;
  rating?: number;
  reviews?: number;
  time?: string;
  options?: { id: string; name: string; price: number }[];
}

export interface UserProfile {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  address?: string;
  savedRoutes: string[];
  paymentMethods: { id: string; last4: string; brand: string }[];
  vehicle?: {
    model: string;
    plate: string;
    type: string;
  };
}

export interface RestaurantOrder {
  id: string;
  _id?: string;
  customerName: string;
  customerPhone?: string;
  customer?: { name: string; email: string; phone?: string };
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  createdAt: Date;
  note?: string;
}

interface AppContextType {
  // Auth
  role: UserRole | null;
  isLoggedIn: boolean;
  userName: string;
  setRole: (role: UserRole) => void;
  login: (name: string, role: UserRole) => void;
  logout: () => void;
  loadSessionData: () => Promise<void>;

  // Cart (customer)
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'qty'>) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;

  // Orders (customer)
  orders: Order[];
  placeOrder: (address: string) => void;

  // Bus routes (driver)
  myRoutes: BusRoute[];
  driverPassengers: any[];
  addRoute: (route: Omit<BusRoute, 'id' | 'status'>) => void;
  updateRouteStatus: (id: string, status: BusRoute['status']) => void;
  updateBookingStatus: (id: string, status: string) => Promise<void>;

  // Bus tickets (passenger)
  myTickets: Ticket[];
  bookTicket: (route: BusRoute) => void;

  // Restaurant (owner)
  myRestaurant: any | null;
  createRestaurant: (data: any) => Promise<void>;
  updateMyRestaurant: (data: any) => Promise<void>;
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  toggleItemAvailability: (id: string) => void;
  restaurantOrders: RestaurantOrder[];
  markOrderComplete: (id: string) => void;
  updateOrderStatus: (id: string, status: string) => Promise<void>;
  refreshRestaurantOrders: () => Promise<void>;
  refreshCustomerOrders: () => Promise<void>;

  // Available routes (passenger browsing)
  allRoutes: BusRoute[];

  // Global Search & Filter
  globalSearchQuery: string;
  setGlobalSearchQuery: (query: string) => void;
  activeGlobalFilter: string | null;
  setActiveGlobalFilter: (filter: string | null) => void;

  // User Profile & Persistent Settings
  user: UserProfile;
  updateUser: (updates: Partial<UserProfile>) => void;
  updateAddress: (address: string) => void;
  updateVehicle: (vehicle: UserProfile['vehicle']) => void;
  addPaymentMethod: (card: { last4: string; brand: string }) => void;
  removePaymentMethod: (id: string) => void;
  updatePaymentMethod: (id: string, updates: Partial<{ last4: string; brand: string }>) => void;
  addSavedRoute: (route: string) => void;
  removeSavedRoute: (route: string) => void;

  // Global Settings
  settings: Record<string, any>;
  updateSetting: (key: string, value: any) => Promise<void>;

  // Favorites
  favoriteDishes: string[];
  favoriteRestaurants: string[];
  toggleFavoriteDish: (id: string) => Promise<void>;
  toggleFavoriteRestaurant: (id: string) => Promise<void>;
}

import { api } from '../lib/api';

const AppContext = createContext<AppContextType | null>(null);

// ─── Seed Data ──────────────────────────────────────────────────────────────
const SEED_ROUTES: BusRoute[] = [
  { id: 'r1', driverName: 'Emeka Okafor', from: 'Ibadan', to: 'Lagos', departureTime: '07:00 AM', arrivalTime: '10:30 AM', price: 3500, seats: 18, seatsLeft: 5, busType: 'AC Luxury', status: 'scheduled', rating: 4.9, reviews: 128, duration: '3h 30m' },
  { id: 'r2', driverName: 'Adamu Yusuf', from: 'Abuja', to: 'Kano', departureTime: '08:30 AM', arrivalTime: '02:00 PM', price: 4200, seats: 14, seatsLeft: 9, busType: 'Executive', status: 'scheduled', rating: 4.7, reviews: 85, duration: '5h 30m' },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [role, setRoleState] = useState<UserRole | null>(null);
  const [isLoggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [myRoutes, setMyRoutes] = useState<BusRoute[]>([]);
  const [driverPassengers, setDriverPassengers] = useState<any[]>([]);
  const [myTickets, setTickets] = useState<Ticket[]>([]);
  const [menuItems, setMenu] = useState<MenuItem[]>([]);
  const [restOrders, setRestOrders] = useState<RestaurantOrder[]>([]);
  const [allRoutes, setAllRoutes] = useState<BusRoute[]>([]);
  const [myRestaurant, setMyRestaurant] = useState<any | null>(null);
  const [loadingRoutes, setLoadingRoutes] = useState(false);

  const fetchAllRoutes = useCallback(async () => {
    setLoadingRoutes(true);
    try {
      const data = await api.get('/routes');
      setAllRoutes(data.map((r: any) => ({ ...r, id: r._id || r.id })));
    } catch (e) {
      console.log('Error fetching all routes:', e);
    } finally {
      setLoadingRoutes(false);
    }
  }, []);

  useEffect(() => {
    fetchAllRoutes();
  }, [fetchAllRoutes]);

  const [user, setUser] = useState<any>({
    name: '',
    email: '',
    address: '',
    savedRoutes: [],
    paymentMethods: [],
  });

  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [activeGlobalFilter, setActiveGlobalFilter] = useState<string | null>(null);

  const [favoriteDishes, setFavoriteDishes] = useState<string[]>([]);
  const [favoriteRestaurants, setFavoriteRestaurants] = useState<string[]>([]);

  const fetchSettings = useCallback(async () => {
    try {
      const data = await api.get('/settings');
      setSettings(data);
    } catch (err) {
      console.log('Error fetching settings:', err);
    }
  }, []);

  const updateSetting = useCallback(async (key: string, value: any) => {
    try {
      await api.post('/settings', { key, value });
      setSettings(prev => ({ ...prev, [key]: value }));
    } catch (err) {
      console.log('Error updating setting:', err);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
    const interval = setInterval(fetchSettings, 3000);
    return () => clearInterval(interval);
  }, [fetchSettings]);

  const toggleFavoriteDish = useCallback(async (id: string) => {
    try {
      const res = await api.post(`/auth/favorites/dish/${id}`);
      setFavoriteDishes(res);
    } catch (err) { }
  }, []);

  const toggleFavoriteRestaurant = useCallback(async (id: string) => {
    try {
      const res = await api.post(`/auth/favorites/restaurant/${id}`);
      setFavoriteRestaurants(res);
    } catch (err) { }
  }, []);

  const loadSessionData = useCallback(async () => {
    try {
      const profile = await api.get('/auth/profile');
      setUser(profile);
      setUserName(profile.name);
      setRoleState(profile.role);
      setLoggedIn(true);

      if (profile.role === 'customer' || profile.role === 'passenger') {
        try {
          const myOrders = await api.get('/orders/myorders');
          setOrders(myOrders.map((o: any) => ({ ...o, id: o._id })));
          const myTicketsData = await api.get('/bookings/mytickets');
          setTickets(myTicketsData);
        } catch (e) { }
      }

      if (profile.role === 'owner' || profile.role === 'manager') {
        try {
          const myRes = await api.get('/restaurants/my');
          
          if (myRes) {
            const resId = myRes._id || myRes.id;
            setMyRestaurant({ ...myRes, id: resId });
            const detail = await api.get(`/restaurants/${resId}`);
            const mappedDishes = (detail.menu || []).map((d: any) => ({
              ...d,
              id: d._id,
              rating: d.rating ?? 0,
              reviews: d.reviews ?? 0,
              time: d.time || '20-30',
              calories: d.calories ?? 0,
              image: typeof d.image === 'string' ? { uri: d.image } : d.image || require('../assets/images/food.png'),
              category: d.category || 'General',
            }));
            setMenu(mappedDishes);
            const rOrders = await api.get(`/orders/restaurant/${myRes._id}`);
            setRestOrders((rOrders || []).map((o: any) => ({
              ...o,
              id: o._id || o.id,
              customerName: o.customer?.name || o.customerName || 'Customer',
              customerPhone: o.customer?.phone || o.customer?.email || o.customerPhone,
            })));
          }
        } catch (e) {
          console.error('Owner data load error:', e);
        }
      }

      if (profile.role === 'driver') {
        try {
          const routes = await api.get('/routes');
          const filtered = routes.filter((r: any) => {
            const driverId = r.driver?._id || r.driver;
            return driverId?.toString() === profile._id?.toString() || driverId?.toString() === profile.id?.toString();
          });
          setMyRoutes(filtered.map((r: any) => ({ ...r, id: r._id })));
          const pax = await api.get('/bookings/passengers');
          setDriverPassengers(pax);
        } catch (e) { }
      }
    } catch (err) {
      console.error('Session load error:', err);
    }
  }, []);

  React.useEffect(() => {
    const checkToken = async () => {
      const AS = require('@react-native-async-storage/async-storage').default;
      const token = await AS.getItem('userToken');
      if (token) loadSessionData();
    };
    checkToken();
  }, [loadSessionData]);

  const updateUser = useCallback(async (updates: any) => {
    try {
      const res = await api.put('/auth/profile', updates);
      setUser(res);
      if (updates.name) setUserName(res.name);
    } catch (e) {
      console.error('Update profile error:', e);
      throw e;
    }
  }, []);

  const addPaymentMethod = useCallback(async (card: { last4: string; brand: string }) => {
    try {
      const currentCards = user.paymentMethods || [];
      const newCards = [...currentCards, { ...card, id: Math.random().toString(36).slice(2, 9) }];
      await updateUser({ paymentMethods: newCards });
    } catch (e) { }
  }, [user, updateUser]);

  const removePaymentMethod = useCallback(async (id: string) => {
    try {
      const newCards = (user.paymentMethods || []).filter((c: any) => c.id !== id && c._id !== id);
      await updateUser({ paymentMethods: newCards });
    } catch (e) { }
  }, [user, updateUser]);

  const updatePaymentMethod = useCallback(async (id: string, updates: any) => {
    try {
      const newCards = (user.paymentMethods || []).map((c: any) => (c.id === id || c._id === id) ? { ...c, ...updates } : c);
      await updateUser({ paymentMethods: newCards });
    } catch (e) { }
  }, [user, updateUser]);

  const login = useCallback((name: string, r: UserRole) => {
    setUserName(name);
    setRoleState(r);
    setLoggedIn(true);
    loadSessionData();
  }, [loadSessionData]);

  const logout = useCallback(async () => {
    const AS = require('@react-native-async-storage/async-storage').default;
    await AS.removeItem('userToken');
    await AS.removeItem('userData');
    setLoggedIn(false);
    setRoleState(null);
    setUserName('');
    setCart([]);
    setUser({ name: '', email: '', savedRoutes: [], paymentMethods: [] });
  }, []);

  const setRole = useCallback((r: UserRole) => setRoleState(r), []);

  const addToCart = useCallback((item: Omit<CartItem, 'qty'>) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((id: string) => setCart(prev => prev.filter(c => c.id !== id)), []);
  const updateQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) { removeFromCart(id); return; }
    setCart(prev => prev.map(c => c.id === id ? { ...c, qty } : c));
  }, [removeFromCart]);
  const clearCart = useCallback(() => setCart([]), []);
  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);

  const placeOrder = useCallback(async (address: string) => {
    if (cart.length === 0) return;
    try {
      const firstItem = cart[0];
      // restaurantId is the canonical field; fall back to restaurant if it looks like a Mongo ID
      const resId = firstItem.restaurantId ||
        (typeof firstItem.restaurant === 'string' && firstItem.restaurant.length === 24
          ? firstItem.restaurant
          : null);

      if (!resId) {
        throw new Error('Invalid Restaurant ID. Please clear your cart and try again.');
      }

      const res = await api.post('/orders', {
        restaurant: resId,
        items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
        total: cartTotal,
        note: `Address: ${address}`
      });
      // Optimistically add — map _id → id
      const mapped = { ...res, id: res._id || res.id };
      setOrders(prev => [mapped, ...prev]);
      clearCart();
      // Then fetch the real list so restaurant name is populated
      try {
        const myOrders = await api.get('/orders/myorders');
        setOrders(myOrders.map((o: any) => ({ ...o, id: o._id })));
      } catch (_) {}
    } catch (err) {
      console.error('Place order error:', err);
      throw err;
    }
  }, [cart, cartTotal, clearCart]);



  const createRestaurant = useCallback(async (data: any) => {
    try {
      const res = await api.post('/restaurants', data);
      const mappedRes = { ...res, id: res._id };
      setMyRestaurant(mappedRes);
      loadSessionData();
    } catch (err) {
      console.error('Create restaurant error:', err);
    }
  }, [loadSessionData]);

  const updateMyRestaurant = useCallback(async (data: any) => {
    try {
      const res = await api.patch('/restaurants/my', data);
      const mappedRes = { ...res, id: res._id };
      setMyRestaurant(mappedRes);
      loadSessionData();
    } catch (err) {
      console.error('Update restaurant error:', err);
      throw err;
    }
  }, [loadSessionData]);

  const addMenuItem = useCallback(async (item: any) => {
    try {
      let targetRestaurantId = myRestaurant?._id || myRestaurant?.id;
      
      if (!targetRestaurantId) {
        // Try to fetch again if not in state
        const restaurants = await api.get('/restaurants');
        const resObj = restaurants.find((r: any) => {
          const ownerId = r.owner?._id || r.owner;
          return ownerId?.toString() === user?._id?.toString() || ownerId?.toString() === user?.id?.toString();
        });
        if (resObj) {
          targetRestaurantId = resObj._id;
          setMyRestaurant(resObj);
        }
      }

      if (targetRestaurantId) {
        const res = await api.post(`/restaurants/${targetRestaurantId}/menu`, item);
        const mappedItem = {
          ...res,
          id: res._id,
          rating: res.rating ?? 0,
          reviews: res.reviews ?? 0,
          time: res.time || '20-30',
          calories: res.calories ?? 0,
          image: typeof res.image === 'string' ? { uri: res.image } : res.image || require('../assets/images/food.png'),
        };
        setMenu(prev => [mappedItem, ...prev]);
      }
    } catch (err) {
      console.error('Add menu item error:', err);
    }
  }, [myRestaurant, user]);

  const toggleItemAvailability = useCallback(async (id: string) => {
    setMenu(prev => prev.map(m => (m.id === id || (m as any)._id === id) ? { ...m, available: !m.available } : m));
  }, []);

  const addRoute = useCallback(async (routeData: any) => {
    try {
      const res = await api.post('/routes', routeData);
      const mappedRes = { ...res, id: res._id };
      setMyRoutes(prev => [mappedRes, ...prev]);
      // Refresh all routes too
      const all = await api.get('/routes');
      setAllRoutes(all.map((r: any) => ({ ...r, id: r._id })));
    } catch (e) {
      console.error('Add route error:', e);
    }
  }, []);

  const updateRouteStatus = useCallback(async (id: string, status: string) => {
    try {
      const routeId = id || (status as any)._id; // Just in case
      const res = await api.patch(`/routes/${id}/status`, { status });
      setMyRoutes(prev => prev.map(r => (r.id === id || (r as any)._id === id) ? { ...r, status: res.status } : r));
    } catch (e) {
      console.error('Update route status error:', e);
      throw e;
    }
  }, []);
  const updateBookingStatus = useCallback(async (id: string, status: string) => {
    try {
      const res = await api.patch(`/bookings/${id}/status`, { status });
      setDriverPassengers(prev => prev.map(p => (p._id === id || p.id === id) ? { ...p, status: res.status } : p));
    } catch (e) { }
  }, []);

  const bookTicket = useCallback(async (routeId: string, seatNo: string) => {
    try {
      // Find the route to check driver
      const route = allRoutes.find(r => r.id === routeId || (r as any)._id === routeId);
      if (route && (route.driver?._id === user._id || route.driver === user._id)) {
        throw new Error('You cannot book your own bus');
      }

      const res = await api.post('/bookings', { routeId, seatNo });
      setTickets(prev => [res, ...prev]);
      // Refresh user tickets to get full details
      const myTicketsData = await api.get('/bookings/mytickets');
      setTickets(myTicketsData);

      // Refresh routes to update seatsLeft
      fetchAllRoutes();

      // Refresh passengers if user is a driver
      if (role === 'driver') {
        const pax = await api.get('/bookings/passengers');
        setDriverPassengers(pax);
      }
    } catch (e) {
      console.error('Book ticket error:', e);
      throw e;
    }
  }, [allRoutes, user, fetchAllRoutes]);

  const refreshRestaurantOrders = useCallback(async () => {
    try {
      const resId = myRestaurant?._id || myRestaurant?.id;
      if (!resId) return;
      const rOrders = await api.get(`/orders/restaurant/${resId}`);
      setRestOrders((rOrders || []).map((o: any) => ({
        ...o,
        id: o._id || o.id,
        customerName: o.customer?.name || o.customerName || 'Customer',
        customerPhone: o.customer?.phone || o.customer?.email || o.customerPhone,
      })));
    } catch (err) {
      console.error('Refresh restaurant orders error:', err);
    }
  }, [myRestaurant]);

  const refreshCustomerOrders = useCallback(async () => {
    try {
      const myOrders = await api.get('/orders/myorders');
      setOrders(myOrders.map((o: any) => ({ ...o, id: o._id })));
    } catch (err) {
      console.error('Refresh customer orders error:', err);
    }
  }, []);

  const updateOrderStatus = useCallback(async (id: string, status: string) => {
    try {
      const res = await api.patch(`/orders/${id}/status`, { status });
      const updated = { ...res, id: res._id || res.id };
      // Update owner restaurant orders
      setRestOrders(prev => prev.map(o => (o.id === id || (o as any)._id === id) ? {
        ...updated,
        customerName: updated.customer?.name || updated.customerName || 'Customer',
        customerPhone: updated.customer?.phone || updated.customer?.email,
      } : o));
      // Also update customer orders array if it exists there
      setOrders(prev => prev.map(o => (o.id === id || (o as any)._id === id) ? updated : o));
    } catch (err) {
      console.error('Update order status error:', err);
      throw err;
    }
  }, []);

  const markOrderComplete = useCallback(async (id: string) => {
    updateOrderStatus(id, 'completed');
  }, [updateOrderStatus]);

  return (
    <AppContext.Provider value={{
      role, isLoggedIn, userName,
      setRole, login, logout, loadSessionData,
      cart, addToCart, removeFromCart, updateQty, clearCart, cartTotal,
      orders, placeOrder,
      myRoutes,
      driverPassengers,
      addRoute,
      updateRouteStatus,
      updateBookingStatus,
      myTickets, bookTicket,
      myRestaurant, createRestaurant, updateMyRestaurant,
      menuItems, addMenuItem, toggleItemAvailability,
      restaurantOrders: restOrders,
      markOrderComplete,
      updateOrderStatus,
      refreshRestaurantOrders,
      refreshCustomerOrders,
      allRoutes,
      globalSearchQuery, setGlobalSearchQuery,
      activeGlobalFilter, setActiveGlobalFilter,
      user, updateUser,
      updateAddress: (a: string) => updateUser({ address: a }),
      updateVehicle: (v: any) => updateUser({ vehicle: v }),
      addPaymentMethod,
      removePaymentMethod,
      updatePaymentMethod,
      addSavedRoute: (r: string) => { },
      removeSavedRoute: (r: string) => { },
      settings,
      updateSetting,
      favoriteDishes,
      favoriteRestaurants,
      toggleFavoriteDish,
      toggleFavoriteRestaurant,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
