import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environment/environment';

@Injectable({ providedIn: 'root' })
export class MaquinariaService {

  private base = `${environment.apiUrl}/api/maquinaria`;

  constructor(private http: HttpClient) { }

  // =========================
  // LISTAR
  // =========================
  listar(filters?: {
    estado?: string;
    tipo_maquinaria_id?: number;
    search?: string;
  }): Observable<any[]> {

    let params = new HttpParams();

    if (filters?.estado) params = params.set('estado', filters.estado);
    if (filters?.tipo_maquinaria_id) params = params.set('tipo', filters.tipo_maquinaria_id);
    if (filters?.search) params = params.set('search', filters.search);

    return this.http.get<any[]>(`${this.base}/`, { params });
  }

  // =========================
  // STATS
  // =========================
  getStats(): Observable<any> {
    return this.http.get(`${this.base}/stats`);
  }

  // =========================
  // TIPOS
  // =========================
  getTipos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/tipos`);
  }

  // =========================
  // CRUD
  // =========================
  getById(id: number): Observable<any> {
    return this.http.get(`${this.base}/${id}`);
  }

  crear(data: FormData) {
    return this.http.post(`${this.base}/`, data);
  }

  actualizar(id: number, data: FormData) {
    return this.http.put(`${this.base}/${id}`, data);
  }

  eliminar(id: number) {
    return this.http.delete(`${this.base}/${id}`);
  }

  getCamposTipo(tipoId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.base}/tipos-maquinaria/${tipoId}/campos`
    );
  }
  // =========================
  // KM / HORAS
  // =========================
  actualizarHoras(id: number, horas: number) {
    return this.http.patch(`${this.base}/${id}/horas`, { horas });
  }

  // =========================
  // ANOMALÍAS DE HORÓMETRO
  // =========================
  listarHorasAnomalias(filters?: {
    maquinaria_id?: number;
    codigo?: string;
    estado?: string;
    desde?: string;
    hasta?: string;
  }): Observable<any[]> {
    let params = new HttpParams();

    if (filters?.maquinaria_id) {
      params = params.set('maquinaria_id', String(filters.maquinaria_id));
    }
    if (filters?.codigo) {
      params = params.set('codigo', filters.codigo);
    }
    if (filters?.estado) {
      params = params.set('estado', filters.estado);
    }
    if (filters?.desde) {
      params = params.set('desde', filters.desde);
    }
    if (filters?.hasta) {
      params = params.set('hasta', filters.hasta);
    }

    return this.http.get<any[]>(`${this.base}/horas-anomalias`, { params });
  }

  aprobarHorasAnomalia(id: number): Observable<any> {
    return this.http.post(`${this.base}/horas-anomalias/${id}/aprobar`, {});
  }

  corregirHorasAnomalia(id: number, horas: number, motivo: string): Observable<any> {
    return this.http.post(`${this.base}/horas-anomalias/${id}/corregir`, {
      horas,
      motivo
    });
  }

  anularHorasAnomalia(id: number, motivo: string): Observable<any> {
    return this.http.post(`${this.base}/horas-anomalias/${id}/anular`, {
      motivo
    });
  }

  restaurarHorasAnomalia(id: number): Observable<any> {
    return this.http.post(`${this.base}/horas-anomalias/${id}/restaurar`, {});
  }
}