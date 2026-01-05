
export enum UserRole {
  CLIENT = 'CLIENT',
  DRIVER = 'DRIVER',
  ADMIN = 'ADMIN'
}

export enum ServiceType {
  RIDE = 'RIDE',
  DELIVERY = 'DELIVERY'
}

export enum RideStatus {
  IDLE = 'IDLE',
  SEARCHING = 'SEARCHING',
  ACCEPTED = 'ACCEPTED',
  PICKUP = 'PICKUP',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  avatar: string;
  rating: number;
}

export interface Driver extends User {
  vehicleModel: string;
  licensePlate: string;
  isOnline: boolean;
  walletBalance: number;
}

export interface RideRequest {
  id: string;
  clientId: string;
  driverId?: string;
  service: ServiceType;
  origin: Location;
  destination: Location;
  price: number;
  status: RideStatus;
  paymentMethod: 'MPESA' | 'EMOLA' | 'CASH';
  createdAt: string;
}
