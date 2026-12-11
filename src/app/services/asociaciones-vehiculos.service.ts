import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from 'src/environment/environment';


export interface AsociacionVehiculo {
  id: number;
  cabezote_id: number;
  no_automotor_id: number;
  cabezote_placa?: string;
  cabezote_tipo?: string;
  cabezote_km_actual?: number;
  cabezote_km_estimado?: number;
  no_automotor_placa?: string;
  no_automotor_tipo?: string;
  no_automotor_km_actual?: number;
  activo: boolean;
  fecha_inicio?: string;
  fecha_fin?: string | null;
  usuario_id?: number | null;
  usuario?: string | null;
  lugar?: string | null;
  observaciones?: string | null;
  km_cabezote_inicial?: number;
  ultima_lectura_cabezote?: number | null;
  km_no_automotor_inicial?: number;
  km_acumulados?: number;
}


@Injectable({
  providedIn: 'root'
})
export class AsociacionesVehiculosService {

  private apiUrl =
    `${environment.apiUrl}/api/asociaciones-vehiculos`;

  constructor(
    private http: HttpClient
  ) {}

  obtenerOpciones(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/opciones`
    );
  }

  listar(activo?: boolean): Observable<AsociacionVehiculo[]> {

    let params = new HttpParams();

    if (activo !== undefined) {
      params = params.set(
        'activo',
        activo ? '1' : '0'
      );
    }

    return this.http.get<AsociacionVehiculo[]>(
      this.apiUrl,
      { params }
    );
  }

  crear(data: any): Observable<any> {
    return this.http.post<any>(
      this.apiUrl,
      data
    );
  }

  actualizar(id: number, data: any): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${id}`,
      data
    );
  }

  desasociar(id: number): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${id}/desasociar`,
      {}
    );
  }

  sincronizar(
    cabezoteId: number,
    lectura?: number
  ): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/sincronizar`,
      {
        cabezote_id: cabezoteId,
        lectura
      }
    );
  }
}
