
import React from 'react';
import { UserRole, ServiceType, RideStatus } from './types';

export const COLORS = {
  primary: '#fbbf24', // Amber 400
  secondary: '#1e293b', // Slate 800
  accent: '#10b981', // Emerald 500
  danger: '#ef4444', // Red 500
};

export const MOCK_CLIENT = {
  id: 'c1',
  name: 'João Silva',
  phone: '+258 84 123 4567',
  role: UserRole.CLIENT,
  avatar: 'https://picsum.photos/seed/joao/200',
  rating: 4.8
};

export const MOCK_DRIVER = {
  id: 'd1',
  name: 'Arnaldo Moto',
  phone: '+258 82 987 6543',
  role: UserRole.DRIVER,
  avatar: 'https://picsum.photos/seed/arnaldo/200',
  rating: 4.9,
  vehicleModel: 'Honda CB 125',
  licensePlate: 'ABC-123-MP',
  isOnline: true,
  walletBalance: 1250.50
};

export const BASE_FARE = 50; // MT
export const KM_RATE = 20; // MT per KM
