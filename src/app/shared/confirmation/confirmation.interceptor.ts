import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import {
  ConfirmationData,
  ConfirmationDetail,
  ConfirmationService,
  ConfirmationType
} from './confirmation.service';

const METODOS_CONFIRMACION = ['POST', 'PUT', 'PATCH', 'DELETE'];

const MODULOS: { [key: string]: string } = {
  vehiculos: 'vehículo',
  maquinaria: 'maquinaria',
  tanqueos: 'tanqueo',
  consorcios: 'consorcio',
  plan: 'plan de mantenimiento',
  'plan-items': 'mantenimiento',
  inspecciones: 'preoperacional',
  usuarios: 'usuario',
  'activo-operador': 'asignación',
  'control-diario': 'control diario',
  viajes: 'viaje',
  alertas: 'alerta',
  mantenimientos: 'mantenimiento',
  reportes: 'reporte',
  importador: 'importación'
};

const ARTICULOS: { [key: string]: string } = {
  'vehículo': 'un',
  'maquinaria': 'una',
  'tanqueo': 'un',
  'consorcio': 'un',
  'plan de mantenimiento': 'un',
  'mantenimiento': 'un',
  'preoperacional': 'un',
  'anomalía': 'una',
  'usuario': 'un',
  'asignación': 'una',
  'control diario': 'un',
  'viaje': 'un',
  'alerta': 'una',
  'reporte': 'un',
  'importación': 'una'
};

@Injectable()
export class ConfirmationInterceptor implements HttpInterceptor {

  constructor(
    private confirmationService: ConfirmationService
  ) { }

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {

    if (!this.debeConfirmar(req)) {
      return next.handle(req);
    }

    const data = this.construirConfirmacion(req);

    return from(
      this.confirmationService.confirm(data)
    ).pipe(
      switchMap((confirmado) => {
        if (!confirmado) {
          return throwError(() => this.errorCancelado(req));
        }

        return next.handle(req);
      })
    );
  }

  private debeConfirmar(req: HttpRequest<any>): boolean {
    const metodo = (req.method || '').toUpperCase();

    if (!METODOS_CONFIRMACION.includes(metodo)) {
      return false;
    }

    if (req.headers.has('X-Skip-Confirm')) {
      return false;
    }

    const url = (req.url || '').toLowerCase();

    if (url.includes('/api/auth/')) {
      return false;
    }

    if (url.includes('/api/auditoria')) {
      return false;
    }

    if (url.includes('/api/test')) {
      return false;
    }

    if (
      url.includes('/pdf')
      || url.includes('/excel')
      || url.includes('/reporte')
      || url.includes('/reportes')
      || url.includes('/export')
      || url.includes('/descargar')
      || url.includes('/formato')
    ) {
      return false;
    }

    // Guardado automático de respuestas y fotos del preoperacional.
    if (/\/api\/inspecciones\/\d+\/respuesta$/.test(url)) {
      return false;
    }

    if (/\/api\/inspecciones\/respuesta\/\d+\/foto$/.test(url)) {
      return false;
    }

    if (url.includes('/api/inspecciones/movil/')) {
      return false;
    }

    return true;
  }

  private construirConfirmacion(
    req: HttpRequest<any>
  ): ConfirmationData {

    const metodo = (req.method || '').toUpperCase();
    const url = req.url || '';

    const tipo: ConfirmationType =
      metodo === 'POST'
        ? 'create'
        : metodo === 'DELETE'
          ? 'delete'
          : 'update';

    const verbo =
      tipo === 'create'
        ? 'crear'
        : tipo === 'delete'
          ? 'eliminar'
          : 'actualizar';

    const modulo = this.obtenerModulo(url);
    const entidadId = this.obtenerEntidadId(url);
    const articulo = ARTICULOS[modulo] || 'un';

    const titulo =
      tipo === 'create'
        ? 'Confirmar creación'
        : tipo === 'delete'
          ? 'Confirmar eliminación'
          : 'Confirmar actualización';

    const sujeto = entidadId
      ? `${modulo} #${entidadId}`
      : modulo;

    const mensaje =
      `¿Deseas ${verbo} ${articulo} ${sujeto}?`;

    const detalles: ConfirmationDetail[] = [
      { label: 'Acción', value: verbo.toUpperCase() },
      { label: 'Módulo', value: modulo },
      {
        label: 'Solicitud',
        value: `${metodo} ${this.rutaCorta(url)}`
      }
    ];

    if (entidadId) {
      detalles.push({
        label: 'Registro',
        value: `#${entidadId}`
      });
    }

    detalles.push(...this.resumirBody(req));

    return {
      title: titulo,
      message: mensaje,
      type: tipo,
      details: detalles,
      confirmText:
        tipo === 'delete'
          ? 'Sí, eliminar'
          : tipo === 'create'
            ? 'Sí, crear'
            : 'Sí, actualizar',
      cancelText: 'Cancelar'
    };
  }

  private rutaCorta(url: string): string {
    const indice = url.indexOf('/api/');

    return indice >= 0 ? url.slice(indice) : url;
  }

  private obtenerModulo(url: string): string {
    const urlLower = url.toLowerCase();

    if (urlLower.includes('/anomalias')) {
      return 'anomalía';
    }

    if (
      /\/api\/(vehiculos|maquinaria)\/\d+\/plan/.test(urlLower)
      || /\/api\/maquinaria\/plan\//.test(urlLower)
      || /\/api\/plan\//.test(urlLower)
    ) {
      return 'plan de mantenimiento';
    }

    const partes = url.split('/').filter(Boolean);
    const apiIndex = partes.findIndex((p) => p === 'api');
    const moduloRaw = apiIndex >= 0 ? partes[apiIndex + 1] : partes[0];

    return MODULOS[moduloRaw] || moduloRaw || 'registro';
  }

  private obtenerEntidadId(url: string): string | null {
    const partes = url.split('/').filter(Boolean);
    const apiIndex = partes.findIndex((p) => p === 'api');

    if (apiIndex < 0) {
      return null;
    }

    const resto = partes.slice(apiIndex + 1);

    const numerico = resto.find((p) => /^\d+$/.test(p));

    if (numerico) {
      return numerico;
    }

    if (resto.length > 1) {
      const candidato = resto[1];

      if (
        candidato
        && ![
          'plan',
          'respuesta',
          'foto',
          'validar',
          'rechazar',
          'finalizar',
          'lectura-inicial',
          'lectura-final',
          'anomalias',
          'pdf'
        ].includes(candidato.toLowerCase())
      ) {
        return candidato;
      }
    }

    return null;
  }

  private resumirBody(req: HttpRequest<any>): ConfirmationDetail[] {
    const body = req.body;
    const detalles: ConfirmationDetail[] = [];

    if (!body) {
      return detalles;
    }

    const clavesIgnoradas = new Set([
      'password',
      'password_hash',
      'token',
      'refresh_token',
      'authorization'
    ]);

    const agregar = (clave: string, valor: any): void => {
      if (clavesIgnoradas.has(clave.toLowerCase())) {
        return;
      }

      let texto = '';

      if (valor instanceof File) {
        texto = valor.name;
      } else if (valor instanceof Blob) {
        texto = 'Archivo adjunto';
      } else if (valor === null || valor === undefined) {
        texto = '—';
      } else if (typeof valor === 'object') {
        try {
          texto = JSON.stringify(valor);
        } catch {
          texto = String(valor);
        }
      } else {
        texto = String(valor);
      }

      if (texto.length > 180) {
        texto = texto.slice(0, 180) + '…';
      }

      if (!texto) {
        return;
      }

      detalles.push({
        label: clave,
        value: texto
      });
    };

    if (body instanceof FormData) {
      body.forEach((valor, clave) => agregar(clave, valor));
    } else if (typeof body === 'object') {
      Object.entries(body).forEach(([clave, valor]) => {
        agregar(clave, valor);
      });
    }

    return detalles.slice(0, 14);
  }

  private errorCancelado(req: HttpRequest<any>): HttpErrorResponse {
    return new HttpErrorResponse({
      status: 0,
      statusText: 'Operación cancelada',
      url: req.url,
      error: {
        error: 'Operación cancelada por el usuario',
        message: 'Operación cancelada por el usuario',
        cancelado: true
      }
    });
  }
}
