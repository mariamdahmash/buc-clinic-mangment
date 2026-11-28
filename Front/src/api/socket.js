import { io } from "socket.io-client";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
const SOCKET_ORIGIN = new URL(API_BASE).origin;

export function connectAdminSocket(token) {
  return io(SOCKET_ORIGIN, { auth: { token }, reconnection: true });
}

export function connectPublicSocket(clinicSlug) {
  return io(SOCKET_ORIGIN, { auth: { clinicSlug }, reconnection: true });
}
