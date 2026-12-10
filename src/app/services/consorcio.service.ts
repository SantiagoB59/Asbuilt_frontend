import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from 'src/environment/environment';

export interface Consorcio {
  id: number;
  nombre: string;
  nit?: string | null;
  direccion?: string | null;
  ciudad?: string | null;
  telefono?: string | null;
  email?: string | null;
  logo_path?: string | null;
  logo_nombre?: string | null;
  logo_url?: string | null;
  activo?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ConsorcioPayload {
  nombre: string;
  nit?: string | null;
  direccion?: string | null;
  ciudad?: string | null;
  telefono?: string | null;
  email?: string | null;
  activo?: boolean | string | number;
}

@Injectable({
  providedIn: 'root'
})
export class ConsorcioService {

  private apiUrl = `${environment.apiUrl}/api/consorcios`;

  constructor(private http: HttpClient) { }

  listar(soloActivos = false): Observable<Consorcio[]> {
    const url = soloActivos
      ? `${this.apiUrl}?activos=1`
      : this.apiUrl;

    return this.http.get<Consorcio[]>(url);
  }

  obtener(id: number): Observable<Consorcio> {
    return this.http.get<Consorcio>(`${this.apiUrl}/${id}`);
  }

  crear(
    data: ConsorcioPayload,
    logo?: File | null
  ): Observable<Consorcio> {
    return this.http.post<Consorcio>(
      this.apiUrl,
      this.buildFormData(data, logo)
    );
  }

  actualizar(
    id: number,
    data: ConsorcioPayload,
    logo?: File | null
  ): Observable<Consorcio> {
    return this.http.put<Consorcio>(
      `${this.apiUrl}/${id}`,
      this.buildFormData(data, logo)
    );
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  urlLogo(path?: string | null): string | null {
    if (!path) {
      return null;
    }

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    return `${environment.apiUrl}${path.startsWith('/') ? '' : '/'}${path}`;
  }

  private buildFormData(
    data: ConsorcioPayload,
    logo?: File | null
  ): FormData {
    const formData = new FormData();

    formData.append('nombre', data.nombre || '');

    formData.append('nit', data.nit || '');
    formData.append('direccion', data.direccion || '');
    formData.append('ciudad', data.ciudad || '');
    formData.append('telefono', data.telefono || '');
    formData.append('email', data.email || '');

    if (data.activo !== undefined) {
      formData.append(
        'activo',
        typeof data.activo === 'boolean'
          ? (data.activo ? '1' : '0')
          : String(data.activo)
      );
    }

    if (logo) {
      formData.append('logo', logo);
    }

    return formData;
  }
}
