import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';

import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../shared/toast/toast.service';
import {
  TanqueoService,
  Tanqueo,
  MetricasTanqueo,
  FiltrosTanqueo
} from '../../services/tanqueo.service';
import {
  Consorcio,
  ConsorcioService
} from '../../services/consorcio.service';

interface ActivoSelect {
  tipo: 'VEHICULO' | 'MAQUINARIA';
  id: number;
  nombre: string;
  detalle?: string;
  lectura?: number | null;
  unidad: 'KM' | 'HORAS';
}

@Component({
  selector: 'app-tanqueo',
  templateUrl: './tanqueo.component.html',
  styleUrls: ['./tanqueo.component.scss']
})
export class TanqueoComponent implements OnInit, OnDestroy {

  // =========================================================
  // ROLES
  // =========================================================

  esAdmin = false;
  usuarioId: number | null = null;

  // =========================================================
  // EDICIÓN
  // =========================================================

  editandoId: number | null = null;
  archivoActualNombre = '';
  showModal = false;

  get esEdicion(): boolean {
    return this.editandoId !== null;
  }

  // =========================================================
  // FORMULARIO
  // =========================================================

  fecha = '';
  activoSeleccionado = '';
  consorcioSeleccionado: number | null = null;
  galones: number | null = null;
  precioGalon: number | null = null;
  tipoCombustible = 'DIESEL';
  estacion = '';
  numeroFactura = '';
  kmActual: number | null = null;
  horometroActual: number | null = null;
  observaciones = '';

  tiposCombustible = [
    'DIESEL',
    'GASOLINA',
    'ACPM',
    'OTRO'
  ];

  // =========================================================
  // DATOS
  // =========================================================

  activos: ActivoSelect[] = [];
  consorcios: Consorcio[] = [];
  tanqueos: Tanqueo[] = [];
  metricas: MetricasTanqueo | null = null;

  // =========================================================
  // FILTROS
  // =========================================================

  fechaDesde = '';
  fechaHasta = '';
  estadoFiltro = '';
  filtroActivo = '';
  filtroConsorcio: number | null = null;
  busquedaActivo = '';

  get tanqueosFiltrados(): Tanqueo[] {
    const termino = this.busquedaActivo
      .trim()
      .toLowerCase();

    if (!termino) {
      return this.tanqueos;
    }

    return this.tanqueos.filter((tanqueo) => {
      const valores = [
        tanqueo.activo_nombre,
        tanqueo.tipo_activo,
        tanqueo.usuario
      ];

      return valores.some((valor) =>
        String(valor ?? '')
          .toLowerCase()
          .includes(termino)
      );
    });
  }

  // =========================================================
  // ESTADOS
  // =========================================================

  cargando = false;
  cargandoDatos = false;
  mensaje = '';
  error = '';

  // =========================================================
  // IMAGEN / CÁMARA
  // =========================================================

  archivo: File | null = null;
  fotoPreview: string | null = null;
  mostrarCamara = false;

  @ViewChild('videoCamara')
  videoCamara?: ElementRef<HTMLVideoElement>;

  @ViewChild('formCard')
  formCard?: ElementRef<HTMLElement>;

  private streamCamara: MediaStream | null = null;

  constructor(
    private tanqueoService: TanqueoService,
    private consorcioService: ConsorcioService,
    private authService: AuthService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    const usuario = this.authService.getUser();

    const rol = (
      usuario?.rol || ''
    ).toString().toLowerCase().trim();

    this.esAdmin = [
      'admin',
      'administrador',
      'supervisor'
    ].includes(rol);

    this.usuarioId = usuario?.id ?? null;

    this.fecha = this.obtenerFechaActual();

    this.cargarDatos();
  }

  ngOnDestroy(): void {
    this.cerrarCamara();
    this.limpiarPreview();
  }

  // =========================================================
  // CARGA GENERAL
  // =========================================================

  cargarDatos(): void {
    this.cargandoDatos = true;

    // Los roles administrativos también pueden tanquear:
    // cargamos sus activos para que escojan cuál tanquear.
    this.cargarActivos();
    this.cargarConsorcios();

    this.cargarTanqueos();
    this.cargarMetricas();
  }

  cargarConsorcios(): void {
    this.consorcioService.listar(true).subscribe({
      next: (data) => {
        this.consorcios = Array.isArray(data) ? data : [];

        if (
          this.consorcioSeleccionado === null
          && this.consorcios.length > 0
        ) {
          this.consorcioSeleccionado = this.consorcios[0].id;
        }
      },
      error: (err) => {
        console.error('Error cargando consorcios:', err);
        this.consorcios = [];
      }
    });
  }

  cargarActivos(): void {
    this.tanqueoService
      .obtenerMisActivos()
      .subscribe({
        next: (respuesta) => {
          const lista: ActivoSelect[] = [];

          (respuesta?.vehiculos || []).forEach(
            (vehiculo: any) => {
              lista.push({
                tipo: 'VEHICULO',
                id: vehiculo.id,
                nombre: vehiculo.placa || `Vehículo ${vehiculo.id}`,
                detalle: [
                  vehiculo.marca,
                  vehiculo.modelo,
                  vehiculo.tipo
                ].filter(Boolean).join(' · '),
                lectura: vehiculo.km_actual ?? null,
                unidad: 'KM'
              });
            }
          );

          (respuesta?.maquinarias || []).forEach(
            (maquinaria: any) => {
              lista.push({
                tipo: 'MAQUINARIA',
                id: maquinaria.id,
                nombre: maquinaria.codigo || `Maquinaria ${maquinaria.id}`,
                detalle: [
                  maquinaria.marca,
                  maquinaria.modelo,
                  maquinaria.tipo
                ].filter(Boolean).join(' · '),
                lectura: maquinaria.horometro_actual ?? null,
                unidad: 'HORAS'
              });
            }
          );

          this.activos = lista;
        },
        error: (err) => {
          console.error('Error cargando activos:', err);
          this.activos = [];
          this.error =
            err?.error?.error ||
            'No fue posible cargar los activos asignados.';
        }
      });
  }

  cargarTanqueos(): void {
    const filtros = this.obtenerFiltros();

    const peticion = this.esAdmin
      ? this.tanqueoService.listarTanqueos(filtros)
      : this.tanqueoService.obtenerMisTanqueos(filtros);

    peticion.subscribe({
      next: (data) => {
        this.tanqueos = Array.isArray(data) ? data : [];
        this.cargandoDatos = false;
      },
      error: (err) => {
        console.error('Error cargando tanqueos:', err);
        this.tanqueos = [];
        this.cargandoDatos = false;
        this.error =
          err?.error?.error ||
          'No fue posible cargar los tanqueos.';
      }
    });
  }

  cargarMetricas(): void {
    const filtros = this.obtenerFiltros();

    const peticion = this.esAdmin
      ? this.tanqueoService.obtenerMetricas(filtros)
      : this.tanqueoService.obtenerMisMetricas(filtros);

    peticion.subscribe({
      next: (data) => {
        this.metricas = data;
      },
      error: (err) => {
        console.error('Error cargando métricas:', err);
        this.metricas = null;
      }
    });
  }

  aplicarFiltros(): void {
    this.cargarTanqueos();
    this.cargarMetricas();
  }

  limpiarFiltros(): void {
    this.fechaDesde = '';
    this.fechaHasta = '';
    this.estadoFiltro = '';
    this.filtroActivo = '';
    this.filtroConsorcio = null;
    this.busquedaActivo = '';
    this.aplicarFiltros();
  }

  private obtenerFiltros(): FiltrosTanqueo {
    const filtros: FiltrosTanqueo = {};

    if (this.fechaDesde) {
      filtros.fecha_desde = this.fechaDesde;
    }

    if (this.fechaHasta) {
      filtros.fecha_hasta = this.fechaHasta;
    }

    if (this.estadoFiltro) {
      filtros.estado = this.estadoFiltro;
    }

    if (this.filtroConsorcio) {
      filtros.consorcio_id = this.filtroConsorcio;
    }

    if (this.filtroActivo) {
      const [tipo, id] = this.filtroActivo.split('-');
      const activoId = Number(id);

      if (activoId) {
        if (tipo === 'VEHICULO') {
          filtros.vehiculo_id = activoId;
        } else if (tipo === 'MAQUINARIA') {
          filtros.maquinaria_id = activoId;
        }
      }
    }

    return filtros;
  }

  // =========================================================
  // SELECCIÓN DE ACTIVO
  // =========================================================

  onActivoChange(): void {
    const activo = this.activos.find(
      item =>
        `${item.tipo}-${item.id}` ===
        this.activoSeleccionado
    );

    this.kmActual = null;
    this.horometroActual = null;

    if (!activo) {
      return;
    }

    if (activo.unidad === 'KM') {
      this.kmActual = activo.lectura ?? null;
    } else {
      this.horometroActual = activo.lectura ?? null;
    }
  }

  activoSeleccionadoObj(): ActivoSelect | null {
    return this.activos.find(
      item =>
        `${item.tipo}-${item.id}` ===
        this.activoSeleccionado
    ) || null;
  }

  // =========================================================
  // GUARDAR
  // =========================================================

  guardar(): void {
    this.mensaje = '';
    this.error = '';

    if (!this.fecha) {
      this.error = 'Seleccione la fecha del tanqueo.';
      return;
    }

    if (!this.activoSeleccionado) {
      this.error = 'Seleccione el vehículo o maquinaria.';
      return;
    }

    if (
      this.galones === null
      || this.galones <= 0
    ) {
      this.error = 'Ingrese la cantidad de galones.';
      return;
    }

    if (!this.esEdicion && !this.archivo) {
      this.error =
        'Adjunte la imagen o soporte del tanqueo.';
      return;
    }

    const activo = this.activoSeleccionadoObj();

    if (!activo) {
      this.error = 'El activo seleccionado no es válido.';
      return;
    }

    this.cargando = true;

    const datos = {
      fecha: this.fecha,
      galones: this.galones,
      vehiculoId: activo.tipo === 'VEHICULO'
        ? activo.id
        : null,
      maquinariaId: activo.tipo === 'MAQUINARIA'
        ? activo.id
        : null,
      consorcioId: this.consorcioSeleccionado,
      precioGalon: this.precioGalon,
      tipoCombustible: this.tipoCombustible,
      estacion: this.estacion,
      numeroFactura: this.numeroFactura,
      kmActual: activo.unidad === 'KM'
        ? this.kmActual
        : null,
      horometroActual: activo.unidad === 'HORAS'
        ? this.horometroActual
        : null,
      observaciones: this.observaciones
    };

    const peticion = this.esEdicion
      ? this.tanqueoService.actualizarTanqueo(
        this.editandoId as number,
        { ...datos, archivo: this.archivo }
      )
      : this.tanqueoService.crearTanqueo({
        ...datos,
        archivo: this.archivo as File
      });

    peticion.subscribe({
      next: () => {
        this.cargando = false;

        const texto = this.esEdicion
          ? 'Tanqueo actualizado correctamente.'
          : 'Tanqueo registrado correctamente.';

        this.mensaje = texto;
        this.toastService.success(texto);

        this.limpiarFormulario();
        this.showModal = false;
        this.cargarTanqueos();
        this.cargarMetricas();
      },
      error: (err) => {
        console.error('Error guardando tanqueo:', err);
        this.cargando = false;
        this.error =
          err?.error?.error ||
          'No fue posible guardar el tanqueo.';
        this.toastService.error(this.error);
      }
    });
  }

  limpiarFormulario(): void {
    this.fecha = this.obtenerFechaActual();
    this.activoSeleccionado = '';
    this.consorcioSeleccionado = this.consorcios.length
      ? this.consorcios[0].id
      : null;
    this.galones = null;
    this.precioGalon = null;
    this.tipoCombustible = 'DIESEL';
    this.estacion = '';
    this.numeroFactura = '';
    this.kmActual = null;
    this.horometroActual = null;
    this.observaciones = '';

    this.editandoId = null;
    this.archivoActualNombre = '';

    this.eliminarFoto();
  }

  // =========================================================
  // IMAGEN
  // =========================================================

  seleccionarArchivo(event: Event): void {
    const input = event.target as HTMLInputElement;

    const archivo =
      input.files && input.files.length > 0
        ? input.files[0]
        : null;

    this.asignarArchivo(archivo);
  }

  private asignarArchivo(archivo: File | null): void {
    this.limpiarPreview();
    this.archivo = archivo;

    if (
      archivo
      && archivo.type.startsWith('image/')
    ) {
      this.fotoPreview =
        URL.createObjectURL(archivo);
    }
  }

  eliminarFoto(): void {
    this.archivo = null;
    this.limpiarPreview();
  }

  private limpiarPreview(): void {
    if (this.fotoPreview) {
      URL.revokeObjectURL(this.fotoPreview);
      this.fotoPreview = null;
    }
  }

  async abrirCamara(): Promise<void> {
    this.error = '';

    if (!navigator.mediaDevices?.getUserMedia) {
      this.error =
        'La cámara no está disponible en este navegador. Puede seleccionar una imagen desde el dispositivo.';
      return;
    }

    try {
      this.mostrarCamara = true;

      this.streamCamara =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: {
              ideal: 'environment'
            }
          },
          audio: false
        });

      setTimeout(() => {
        if (!this.videoCamara) {
          return;
        }

        const video =
          this.videoCamara.nativeElement;

        video.srcObject = this.streamCamara;
        video.play().catch(() => { });
      }, 100);

    } catch (err: any) {
      console.error('Error accediendo a cámara:', err);
      this.mostrarCamara = false;

      const nombreError = err?.name || '';
      if (nombreError === 'NotAllowedError' || nombreError === 'PermissionDeniedError') {
        this.error = 'Permiso de cámara denegado. Habilite el permiso de cámara en la configuración del navegador/dispositivo e intente nuevamente.';
      } else if (nombreError === 'NotFoundError' || nombreError === 'DevicesNotFoundError') {
        this.error = 'No se encontró una cámara disponible en este dispositivo.';
      } else {
        this.error = 'No fue posible acceder a la cámara. Verifique los permisos o seleccione una imagen.';
      }
      this.toastService.error(this.error);
    }
  }

  tomarFoto(): void {
    if (!this.videoCamara) {
      this.error = 'La cámara todavía no está lista.';
      return;
    }

    const video = this.videoCamara.nativeElement;

    if (
      !video.videoWidth
      || !video.videoHeight
    ) {
      this.error = 'La cámara todavía no está lista.';
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const contexto = canvas.getContext('2d');

    if (!contexto) {
      this.error =
        'No fue posible procesar la fotografía.';
      return;
    }

    contexto.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          this.error =
            'No fue posible generar la fotografía.';
          return;
        }

        const archivo = new File(
          [blob],
          `tanqueo-${Date.now()}.jpg`,
          { type: 'image/jpeg' }
        );

        this.asignarArchivo(archivo);
        this.cerrarCamara();
      },
      'image/jpeg',
      0.9
    );
  }

  cerrarCamara(): void {
    if (this.streamCamara) {
      this.streamCamara
        .getTracks()
        .forEach(track => track.stop());

      this.streamCamara = null;
    }

    if (this.videoCamara) {
      this.videoCamara.nativeElement.srcObject = null;
    }

    this.mostrarCamara = false;
  }

  // =========================================================
  // EDICIÓN / ELIMINACIÓN
  // =========================================================

  abrirCrearTanqueo(): void {
    this.mensaje = '';
    this.error = '';
    this.limpiarFormulario();
    this.showModal = true;
  }

  cerrarModal(): void {
    if (this.cargando) {
      return;
    }

    this.showModal = false;
  }

  editar(tanqueo: Tanqueo): void {
    this.mensaje = '';
    this.error = '';

    const tipo: 'VEHICULO' | 'MAQUINARIA' =
      tanqueo.tipo_activo === 'MAQUINARIA'
        ? 'MAQUINARIA'
        : 'VEHICULO';

    const activoId = tanqueo.activo_id ?? (
      tipo === 'MAQUINARIA'
        ? tanqueo.maquinaria_id
        : tanqueo.vehiculo_id
    );

    if (!activoId) {
      this.error = 'El tanqueo no tiene un activo asociado.';
      return;
    }

    const valor = `${tipo}-${activoId}`;

    if (!this.activos.some(
      item => `${item.tipo}-${item.id}` === valor
    )) {
      this.activos = [
        ...this.activos,
        {
          tipo,
          id: activoId,
          nombre: tanqueo.activo_nombre ||
            `${tipo === 'MAQUINARIA' ? 'Maquinaria' : 'Vehículo'} ${activoId}`,
          detalle: '',
          lectura: tanqueo.lectura ?? null,
          unidad: tipo === 'MAQUINARIA' ? 'HORAS' : 'KM'
        }
      ];
    }

    if (
      tanqueo.consorcio_id
      && !this.consorcios.some(
        (item) => item.id === tanqueo.consorcio_id
      )
    ) {
      this.consorcios = [
        ...this.consorcios,
        {
          id: tanqueo.consorcio_id,
          nombre: tanqueo.consorcio_nombre || 'Consorcio',
          activo: false
        }
      ];
    }

    this.editandoId = tanqueo.id;
    this.archivoActualNombre = tanqueo.archivo_nombre || '';

    this.fecha = (tanqueo.fecha || '').slice(0, 10) ||
      this.obtenerFechaActual();

    this.activoSeleccionado = valor;
    this.consorcioSeleccionado =
      tanqueo.consorcio_id ?? null;
    this.galones = tanqueo.galones ?? null;
    this.precioGalon = tanqueo.precio_galon ?? null;
    this.tipoCombustible = tanqueo.tipo_combustible || 'DIESEL';
    this.estacion = tanqueo.estacion || '';
    this.numeroFactura = tanqueo.numero_factura || '';
    this.observaciones = tanqueo.observaciones || '';

    if (tipo === 'VEHICULO') {
      this.kmActual =
        tanqueo.km_actual ?? tanqueo.lectura ?? null;
      this.horometroActual = null;
    } else {
      this.horometroActual =
        tanqueo.horometro_actual ?? tanqueo.lectura ?? null;
      this.kmActual = null;
    }

    this.eliminarFoto();

    this.showModal = true;
  }

  cancelarEdicion(): void {
    this.limpiarFormulario();
    this.showModal = false;
    this.mensaje = '';
    this.error = '';
  }

  puedeEditar(tanqueo: Tanqueo): boolean {
    if (this.esAdmin) {
      return true;
    }

    return (
      tanqueo.usuario_id === this.usuarioId &&
      String(tanqueo.estado || '').toUpperCase() !== 'VALIDADO'
    );
  }

  eliminar(tanqueo: Tanqueo): void {
    const fecha = tanqueo.fecha
      ? new Date(
        `${tanqueo.fecha.slice(0, 10)}T00:00:00`
      ).toLocaleDateString('es-CO')
      : '';

    const activo = tanqueo.activo_nombre || 'este activo';

    const confirmado = window.confirm(
      `¿Eliminar el tanqueo del ${fecha} para ${activo}? Esta acción no se puede deshacer.`
    );

    if (!confirmado) {
      return;
    }

    this.tanqueoService
      .eliminarTanqueo(tanqueo.id)
      .subscribe({
        next: () => {
          this.toastService.success('Tanqueo eliminado correctamente.');
          this.mensaje = 'Tanqueo eliminado correctamente.';

          if (this.editandoId === tanqueo.id) {
            this.limpiarFormulario();
          }

          this.cargarTanqueos();
          this.cargarMetricas();
        },
        error: (err) => {
          this.error =
            err?.error?.error ||
            'No fue posible eliminar el tanqueo.';
          this.toastService.error(this.error);
        }
      });
  }

  // =========================================================
  // ADMIN
  // =========================================================

  validar(tanqueo: Tanqueo): void {
    this.tanqueoService
      .validar(tanqueo.id)
      .subscribe({
        next: () => {
          this.mensaje =
            'Tanqueo validado correctamente.';
          this.toastService.success('Tanqueo validado correctamente.');
          this.cargarTanqueos();
          this.cargarMetricas();
        },
        error: (err) => {
          this.error =
            err?.error?.error ||
            'No fue posible validar el tanqueo.';
          this.toastService.error(this.error);
        }
      });
  }

  rechazar(tanqueo: Tanqueo): void {
    const observacion = window.prompt(
      'Motivo del rechazo (opcional):'
    );

    this.tanqueoService
      .rechazar(tanqueo.id, observacion || undefined)
      .subscribe({
        next: () => {
          this.mensaje = 'Tanqueo rechazado.';
          this.toastService.success('Tanqueo rechazado.');
          this.cargarTanqueos();
          this.cargarMetricas();
        },
        error: (err) => {
          this.error =
            err?.error?.error ||
            'No fue posible rechazar el tanqueo.';
          this.toastService.error(this.error);
        }
      });
  }

  verSoporte(tanqueo: Tanqueo): void {
    const url = this.tanqueoService.urlArchivo(
      tanqueo.archivo_path
    );

    if (url) {
      window.open(url, '_blank');
    }
  }

  // =========================================================
  // UTILIDADES
  // =========================================================

  private obtenerFechaActual(): string {
    const ahora = new Date();

    const year = ahora.getFullYear();
    const month = String(
      ahora.getMonth() + 1
    ).padStart(2, '0');
    const day = String(
      ahora.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  estadoRendimientoClass(estado?: string): string {
    switch ((estado || '').toUpperCase()) {
      case 'NORMAL':
        return 'rendimiento-normal';
      case 'ANORMAL_ALTO':
        return 'rendimiento-alto';
      case 'ANORMAL_BAJO':
        return 'rendimiento-bajo';
      default:
        return 'rendimiento-sin-datos';
    }
  }

  estadoRendimientoTexto(estado?: string): string {
    switch ((estado || '').toUpperCase()) {
      case 'NORMAL':
        return 'Normal';
      case 'ANORMAL_ALTO':
        return 'Anormal alto';
      case 'ANORMAL_BAJO':
        return 'Anormal bajo';
      default:
        return 'Sin datos';
    }
  }

  estadoClass(estado?: string): string {
    switch ((estado || '').toUpperCase()) {
      case 'VALIDADO':
        return 'estado-validado';
      case 'RECHAZADO':
        return 'estado-rechazado';
      default:
        return 'estado-registrado';
    }
  }
}
