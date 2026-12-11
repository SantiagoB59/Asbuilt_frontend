import { Component, OnInit } from '@angular/core';

import {
  AsociacionVehiculo,
  AsociacionesVehiculosService
} from '../../services/asociaciones-vehiculos.service';

import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../shared/toast/toast.service';


@Component({
  selector: 'app-asociaciones-vehiculos',
  templateUrl: './asociaciones-vehiculos.component.html',
  styleUrls: ['./asociaciones-vehiculos.component.scss']
})
export class AsociacionesVehiculosComponent implements OnInit {

  cargando = false;
  guardando = false;
  error = '';

  automotores: any[] = [];
  noAutomotores: any[] = [];
  asociaciones: AsociacionVehiculo[] = [];

  showModal = false;

  cabezoteId: number | null = null;
  noAutomotorId: number | null = null;
  lugar = '';
  observaciones = '';
  lecturaCabezote: number | null = null;

  constructor(
    private service: AsociacionesVehiculosService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.cargar();
  }


  // =========================================================
  // CARGA
  // =========================================================

  cargar(): void {

    this.cargando = true;
    this.error = '';

    this.service.obtenerOpciones().subscribe({

      next: (data) => {

        this.automotores = (data?.automotores || []).filter(
          (vehiculo: any) => String(
            vehiculo?.tipo_vehiculo || ''
          ).toUpperCase().includes('TRACT')
        );

        this.noAutomotores = data?.no_automotores || [];

        this.service.listar().subscribe({

          next: (asociaciones) => {
            this.asociaciones = asociaciones || [];
            this.cargando = false;
          },

          error: (err) => {
            console.error('Error cargando asociaciones:', err);
            this.error =
              err?.error?.error ||
              'No fue posible cargar las asociaciones.';
            this.cargando = false;
          }
        });
      },

      error: (err) => {
        console.error('Error cargando opciones:', err);
        this.error =
          err?.error?.error ||
          'No fue posible cargar los vehículos.';
        this.cargando = false;
      }
    });
  }


  // =========================================================
  // LISTAS
  // =========================================================

  get asociacionesActivas(): AsociacionVehiculo[] {
    return this.asociaciones.filter(a => a.activo);
  }

  get asociacionesCerradas(): AsociacionVehiculo[] {
    return this.asociaciones.filter(a => !a.activo);
  }

  get cabezoteSeleccionado(): any {
    return this.automotores.find(
      v => v.id === this.cabezoteId
    );
  }

  get noAutomotorSeleccionado(): any {
    return this.noAutomotores.find(
      v => v.id === this.noAutomotorId
    );
  }


  // =========================================================
  // MODAL
  // =========================================================

  abrirModal(): void {

    this.cabezoteId = null;
    this.noAutomotorId = null;
    this.lugar = '';
    this.observaciones = '';
    this.lecturaCabezote = null;
    this.error = '';

    this.showModal = true;
  }

  cerrarModal(): void {
    this.showModal = false;
    this.guardando = false;
  }

  onCabezoteChange(): void {

    const cabezote = this.cabezoteSeleccionado;

    this.lecturaCabezote = cabezote
      ? (cabezote.km_actual ?? 0)
      : null;
  }


  // =========================================================
  // GUARDAR
  // =========================================================

  guardar(): void {

    if (!this.cabezoteId) {
      this.error = 'Seleccione el cabezote.';
      return;
    }

    if (!this.noAutomotorId) {
      this.error = 'Seleccione el vehículo no automotor.';
      return;
    }

    if (this.cabezoteId === this.noAutomotorId) {
      this.error = 'El cabezote y el vehículo no automotor deben ser diferentes.';
      return;
    }

    this.guardando = true;
    this.error = '';

    const usuario = this.authService.getUser();

    this.service.crear({
      cabezote_id: this.cabezoteId,
      no_automotor_id: this.noAutomotorId,
      lugar: this.lugar,
      observaciones: this.observaciones,
      km_cabezote_inicial: this.lecturaCabezote,
      usuario_id: usuario?.id || null
    }).subscribe({

      next: () => {
        this.guardando = false;
        this.showModal = false;
        this.toastService.success(
          'Asociación creada correctamente.'
        );
        this.cargar();
      },

      error: (err) => {
        console.error('Error creando asociación:', err);
        this.error =
          err?.error?.error ||
          'No fue posible crear la asociación.';
        this.guardando = false;
      }
    });
  }


  // =========================================================
  // DESASOCIAR
  // =========================================================

  desasociar(asociacion: AsociacionVehiculo): void {

    this.service.desasociar(asociacion.id).subscribe({

      next: () => {
        this.toastService.success(
          'Vehículo desasociado correctamente.'
        );
        this.cargar();
      },

      error: (err) => {
        console.error('Error desasociando:', err);
        this.toastService.error(
          err?.error?.error ||
          'No fue posible desasociar el vehículo.'
        );
      }
    });
  }


  // =========================================================
  // UTILIDADES
  // =========================================================

  formatearFecha(valor?: string | null): string {

    if (!valor) {
      return '—';
    }

    const fecha = new Date(valor);

    if (isNaN(fecha.getTime())) {
      return valor;
    }

    return fecha.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
}
