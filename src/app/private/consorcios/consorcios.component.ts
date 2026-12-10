import { Component, OnDestroy, OnInit } from '@angular/core';

import {
  Consorcio,
  ConsorcioService
} from '../../services/consorcio.service';
import { ToastService } from '../../shared/toast/toast.service';

type ModalMode = 'crear' | 'editar';

@Component({
  selector: 'app-consorcios',
  templateUrl: './consorcios.component.html',
  styleUrls: ['./consorcios.component.scss']
})
export class ConsorciosComponent implements OnInit, OnDestroy {

  consorcios: Consorcio[] = [];

  cargando = false;
  guardando = false;
  error = '';

  searchTerm = '';
  filtroEstado = '';

  showModal = false;
  modalMode: ModalMode = 'crear';
  editandoId: number | null = null;
  consorcioEditando: Consorcio | null = null;

  showConfirm = false;
  consorcioParaEliminar: Consorcio | null = null;

  formulario = {
    nombre: '',
    nit: '',
    direccion: '',
    ciudad: '',
    telefono: '',
    email: '',
    activo: true
  };

  logo: File | null = null;
  logoPreview: string | null = null;

  get esEdicion(): boolean {
    return this.editandoId !== null;
  }

  get tituloModal(): string {
    return this.modalMode === 'editar'
      ? 'EDITAR CONSORCIO'
      : 'CREAR CONSORCIO';
  }

  get consorciosFiltrados(): Consorcio[] {
    const termino = this.searchTerm.trim().toLowerCase();

    return this.consorcios.filter((consorcio) => {
      if (this.filtroEstado === 'activo' && consorcio.activo === false) {
        return false;
      }

      if (this.filtroEstado === 'inactivo' && consorcio.activo !== false) {
        return false;
      }

      if (!termino) {
        return true;
      }

      const valores = [
        consorcio.nombre,
        consorcio.nit,
        consorcio.direccion,
        consorcio.ciudad,
        consorcio.telefono,
        consorcio.email
      ];

      return valores.some((valor) =>
        String(valor ?? '')
          .toLowerCase()
          .includes(termino)
      );
    });
  }

  get totalConsorcios(): number {
    return this.consorcios.length;
  }

  get totalActivos(): number {
    return this.consorcios.filter((c) => c.activo !== false).length;
  }

  get totalInactivos(): number {
    return this.consorcios.filter((c) => c.activo === false).length;
  }

  constructor(
    private consorcioService: ConsorcioService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.cargar();
  }

  ngOnDestroy(): void {
    this.limpiarPreview();
  }

  cargar(): void {
    this.cargando = true;

    this.consorcioService.listar().subscribe({
      next: (data) => {
        this.consorcios = Array.isArray(data) ? data : [];
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error cargando consorcios:', err);
        this.error =
          err?.error?.error ||
          'No fue posible cargar los consorcios.';
        this.cargando = false;
      }
    });
  }

  abrirCrear(): void {
    this.modalMode = 'crear';
    this.editandoId = null;
    this.consorcioEditando = null;
    this.resetFormulario();
    this.showModal = true;
  }

  abrirEditar(consorcio: Consorcio): void {
    this.modalMode = 'editar';
    this.editandoId = consorcio.id;
    this.consorcioEditando = consorcio;

    this.formulario = {
      nombre: consorcio.nombre || '',
      nit: consorcio.nit || '',
      direccion: consorcio.direccion || '',
      ciudad: consorcio.ciudad || '',
      telefono: consorcio.telefono || '',
      email: consorcio.email || '',
      activo: consorcio.activo !== false
    };

    this.logo = null;
    this.limpiarPreview();
    this.showModal = true;
  }

  cerrarModal(): void {
    this.showModal = false;
    this.modalMode = 'crear';
    this.editandoId = null;
    this.consorcioEditando = null;
    this.resetFormulario();
  }

  seleccionarLogo(event: Event): void {
    const input = event.target as HTMLInputElement;

    const archivo = input.files && input.files.length
      ? input.files[0]
      : null;

    this.limpiarPreview();

    this.logo = archivo;

    if (archivo && archivo.type.startsWith('image/')) {
      this.logoPreview = URL.createObjectURL(archivo);
    }
  }

  quitarLogo(): void {
    this.logo = null;
    this.limpiarPreview();
  }

  guardar(): void {
    this.error = '';

    if (!this.formulario.nombre.trim()) {
      this.error = 'El nombre del consorcio es obligatorio.';
      return;
    }

    this.guardando = true;

    const payload = {
      nombre: this.formulario.nombre.trim(),
      nit: this.formulario.nit.trim(),
      direccion: this.formulario.direccion.trim(),
      ciudad: this.formulario.ciudad.trim(),
      telefono: this.formulario.telefono.trim(),
      email: this.formulario.email.trim(),
      activo: this.formulario.activo
    };

    const peticion = this.esEdicion
      ? this.consorcioService.actualizar(
        this.editandoId as number,
        payload,
        this.logo
      )
      : this.consorcioService.crear(payload, this.logo);

    peticion.subscribe({
      next: () => {
        this.toastService.success(
          this.esEdicion
            ? 'Consorcio actualizado correctamente.'
            : 'Consorcio creado correctamente.'
        );

        this.guardando = false;
        this.cerrarModal();
        this.cargar();
      },
      error: (err) => {
        console.error('Error guardando consorcio:', err);
        this.error =
          err?.error?.error ||
          'No fue posible guardar el consorcio.';
        this.toastService.error(this.error);
        this.guardando = false;
      }
    });
  }

  pedirEliminar(consorcio: Consorcio): void {
    this.consorcioParaEliminar = consorcio;
    this.showConfirm = true;
  }

  cancelarEliminar(): void {
    this.consorcioParaEliminar = null;
    this.showConfirm = false;
  }

  confirmarEliminar(): void {
    const consorcio = this.consorcioParaEliminar;

    if (!consorcio) {
      return;
    }

    this.consorcioService.eliminar(consorcio.id).subscribe({
      next: () => {
        this.toastService.success(
          'Consorcio desactivado correctamente.'
        );
        this.cancelarEliminar();
        this.cargar();
      },
      error: (err) => {
        console.error('Error desactivando consorcio:', err);
        this.toastService.error(
          err?.error?.error ||
          'No fue posible desactivar el consorcio.'
        );
      }
    });
  }

  urlLogo(consorcio: Consorcio): string | null {
    return this.consorcioService.urlLogo(consorcio.logo_url);
  }

  trackById(_: number, consorcio: Consorcio): number {
    return consorcio.id;
  }

  private resetFormulario(): void {
    this.formulario = {
      nombre: '',
      nit: '',
      direccion: '',
      ciudad: '',
      telefono: '',
      email: '',
      activo: true
    };

    this.logo = null;
    this.limpiarPreview();
  }

  private limpiarPreview(): void {
    if (this.logoPreview) {
      URL.revokeObjectURL(this.logoPreview);
      this.logoPreview = null;
    }
  }
}
