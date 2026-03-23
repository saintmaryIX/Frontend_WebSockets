import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

export interface ConnectionStatePayload {
  socketId: string;
  connectedAt: number;
  usuarioId?: string;
  organizacionId?: string;
}

export interface Mensaje {
  usuario: any;
  organizacion: string; 
  contenido: string;
  _id?: string;
  leido?: boolean;
  createdAt?: string;
}

@Injectable({
  providedIn: 'root',
})
export class Chat {
  private socket: Socket;
  private readonly SERVER_URL = 'http://localhost:1337';

  constructor(private http: HttpClient) {
    this.socket = io(this.SERVER_URL);

    this.socket.on('connect', () => {
      console.log('✅ Socket conectado:', this.socket.id);
    });

    this.socket.on('disconnect', () => {
    });

    this.socket.on('user-typing', () => {
    });
  }

  getHistory(): Observable<Mensaje[]> {
    return this.http.get<Mensaje[]>(`${this.SERVER_URL}/mensajes`);
  }

  joinOrganization(organizacionId: string): void {
    this.socket.emit('join-organization', organizacionId);
  }

  setConnectionContext(usuarioId: string, organizacionId: string): void {
    this.socket.emit('set-connection-context', {
      usuarioId,
      organizacionId,
    });
  }

  sendMessage(mensaje: Mensaje): void {
    this.socket.emit('message', mensaje);
  }

  sendTyping(usuario: string, usuarioName: string): void {
  this.socket.emit('typing', { usuario: usuario, usuarioName: usuarioName });
  }

  stopTyping(usuario: string, usuarioName: string): void {
  this.socket.emit('stop-typing', { usuario: usuario, usuarioName: usuarioName });
  }

  onUserTyping(): Observable<any> {
    return new Observable((observer: { next: (value: any) => void }) => {
      const listener = (data: any) => {
        observer.next(data);
      };

      this.socket.on('user-typing', listener);

      return () => {
        this.socket.off('user-typing', listener);
      };
    });
  }

  onUserStopTyping(): Observable<any> {
    return new Observable((observer: { next: (value: any) => void }) => {
      const listener = (data: any) => {
        observer.next(data);
      };

      this.socket.on('user-stop-typing', listener);

      return () => {
        this.socket.off('user-stop-typing', listener);
      };
    });
  }

  getMessages(): Observable<Mensaje> {
    return new Observable((observer: { next: (value: Mensaje) => void }) => {
      const listener = (data: Mensaje) => {
        observer.next(data);
      };

      this.socket.on('message', listener);

      return () => {
        this.socket.off('message', listener);
      };
    });
  }

  getConnectionsState(): Observable<ConnectionStatePayload[]> {
    return new Observable((observer: { next: (value: ConnectionStatePayload[]) => void }) => {
      const listener = (data: ConnectionStatePayload[]) => {
        observer.next(data);
      };

      this.socket.on('connections-state', listener);

      return () => {
        this.socket.off('connections-state', listener);
      };
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}
