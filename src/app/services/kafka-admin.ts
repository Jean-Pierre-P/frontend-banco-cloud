import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from '../auth/auth.config';

export interface TopicRequest {
  name: string;
  partitions: number;
  replicationFactor: number;
  configs?: Record<string, string>;
}

export interface TopicInfoResponse {
  name: string;
  partitions: number;
  replicationFactor: number;
  configs: Record<string, string>;
}

export interface MiembroGrupo {
  clientId: string;
  host: string;
  particiones: string[];
}

export interface OffsetParticion {
  topico: string;
  particion: number;
  offsetConfirmado: number;
  offsetFinal: number;
  lag: number;
}

export interface ConsumerGroupResponse {
  groupId: string;
  partitionAssignor: string;
  miembros: MiembroGrupo[];
  offsets: OffsetParticion[];
  lagTotal: number;
}

@Injectable({
  providedIn: 'root',
})
export class KafkaAdminService {
  private readonly baseUrl = `${API_BASE}/api/v1/kafka-admin`;

  constructor(private http: HttpClient) {}

  // --- Tópicos ---

  listarTopicos(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/topics`);
  }

  describirTopico(name: string): Observable<TopicInfoResponse> {
    return this.http.get<TopicInfoResponse>(`${this.baseUrl}/topics/${encodeURIComponent(name)}`);
  }

  crearTopico(req: TopicRequest): Observable<Record<string, string>> {
    return this.http.post<Record<string, string>>(`${this.baseUrl}/topics`, req);
  }

  modificarConfig(name: string, configs: Record<string, string>): Observable<Record<string, string>> {
    return this.http.patch<Record<string, string>>(
      `${this.baseUrl}/topics/${encodeURIComponent(name)}/config`,
      { configs }
    );
  }

  aumentarParticiones(name: string, partitions: number): Observable<Record<string, string>> {
    return this.http.put<Record<string, string>>(
      `${this.baseUrl}/topics/${encodeURIComponent(name)}/partitions`,
      { partitions }
    );
  }

  eliminarTopico(name: string): Observable<Record<string, string>> {
    return this.http.delete<Record<string, string>>(`${this.baseUrl}/topics/${encodeURIComponent(name)}`);
  }

  // --- Consumer Groups ---

  listarGrupos(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/consumer-groups`);
  }

  describirGrupo(groupId: string): Observable<ConsumerGroupResponse> {
    return this.http.get<ConsumerGroupResponse>(
      `${this.baseUrl}/consumer-groups/${encodeURIComponent(groupId)}`
    );
  }

  eliminarGrupo(groupId: string): Observable<Record<string, string>> {
    return this.http.delete<Record<string, string>>(
      `${this.baseUrl}/consumer-groups/${encodeURIComponent(groupId)}`
    );
  }
}