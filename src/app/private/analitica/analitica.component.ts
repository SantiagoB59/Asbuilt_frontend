import {
  Component,
  ElementRef,
  OnInit,
  ViewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { AnaliticaService } from '../../services/analitica.service';

@Component({
  selector: 'app-analitica',
  templateUrl: './analitica.component.html',
  styleUrls: ['./analitica.component.scss']
})
export class AnaliticaComponent implements OnInit {

  @ViewChild('assetSelect')
  assetSelect?: ElementRef<HTMLSelectElement>;

  // =========================================================
  // ESTADO
  // =========================================================

  cargando = false;
  error = '';

  // =========================================================
  // FILTROS
  // =========================================================

  periodoSeleccionado: string = '30';

  tipoActivo: 'TODOS' | 'VEHICULOS' | 'MAQUINARIA' = 'TODOS';

  activoSeleccionado: string = 'TODOS';

  rankingSeleccionado: string = 'EFICIENCIA';


  // =========================================================
  // ACTIVOS
  // =========================================================

  activos: any[] = [];


  // =========================================================
  // MÉTRICAS
  // =========================================================

  metricas = {
    totalActivos: 0,
    activosOperativos: 0,
    kmRecorridos: 0,
    crecimientoKm: 0,
    consumoPromedio: 0,
    unidadConsumoPromedio: 'km/gal',
    eficienciaCombustible: 0,
    galonesCombustible: 0,
    litrosCombustible: 0,
    tanqueos: 0,
    precioGalonPromedio: 0,
    alertasRendimiento: 0,
    costoCombustible: 0,
    costoMantenimiento: 0,
    mantenimientosPendientes: 0,
    disponibilidad: 0,
    alertasActivas: 0,
    alertasCriticas: 0
  };


  // =========================================================
  // TANQUEO REAL
  // =========================================================

  tanqueo = {
    resumen: {
      tanqueos: 0,
      activos: 0,
      total_galones: 0,
      total_costo: 0,
      recorrido_total: 0,
      rendimiento_promedio: null as number | null,
      costo_por_unidad: null as number | null,
      precio_galon_promedio: null as number | null,
      alertas_rendimiento: 0,
      tolerancia_rendimiento: 3
    },
    por_activo: [] as any[],
    alertas_rendimiento: [] as any[],
    tolerancia_rendimiento: 3
  };

  combustible = {
    tipoCalculo: '',
    fuente: '',
    galonesTotales: 0,
    costoTotal: 0,
    precioGalonPromedio: null as number | null,
    rendimientoPromedio: null as number | null,
    alertasRendimiento: 0,
    toleranciaRendimiento: 3
  };


  // =========================================================
  // COMBUSTIBLE
  // =========================================================

  consumoCombustible: any[] = [];


  // =========================================================
  // RENDIMIENTO
  // =========================================================

  rendimientoActivos: any[] = [];


  // =========================================================
  // COSTOS
  // =========================================================

  costos = {
    costoTotal: 0,
    combustible: 0,
    porcentajeCombustible: 0,
    mantenimiento: 0,
    porcentajeMantenimiento: 0,
    otros: 0,
    porcentajeOtros: 0
  };


  // =========================================================
  // MANTENIMIENTO
  // =========================================================

  mantenimiento = {
    porcentajeCumplimiento: 0,
    completados: 0,
    pendientes: 0,
    vencidos: 0
  };


  // =========================================================
  // ALERTAS MANTENIMIENTO
  // =========================================================

  alertasMantenimiento: any[] = [];


  // =========================================================
  // OPERACIÓN
  // =========================================================

  operacion = {
    utilizacion: 0,
    horasOperativas: 0,
    promedioHoras: 0,
    metaHoras: 0,
    viajes: 0,
    viajesFinalizados: 0,
    viajesCancelados: 0,
    cargaTransportada: 0
  };


  // =========================================================
  // RENTABILIDAD
  // =========================================================

  rentabilidad = {
    disponible: false,
    porcentaje: 0,
    ingresos: null as number | null,
    costos: 0,
    utilidad: null as number | null,
    porcentajeCostos: 0
  };


  // =========================================================
  // INSPECCIONES
  // =========================================================

  inspecciones = {
    total: 0,
    sinNovedades: 0,
    conAnomalias: 0,
    criticas: 0
  };


  // =========================================================
  // RANKINGS
  // =========================================================

  rankingMejores: any[] = [];

  rankingPeores: any[] = [];


  // =========================================================
  // ALERTAS
  // =========================================================

  ultimasAlertas: any[] = [];


  // =========================================================
  // GRÁFICA KM
  // =========================================================

  graficaKm: any[] = [];

  chartPuntos = '';

  chartArea = '';

  chartMax = 0;

  chartYLabels: number[] = [0, 0, 0, 0, 0];

  chartXLabels: string[] = [];


  // =========================================================
  // FECHA ACTUALIZACIÓN
  // =========================================================

  ultimaActualizacion = '';


  // =========================================================
  // CONSTRUCTOR
  // =========================================================

  constructor(
    private analiticaService: AnaliticaService,
    private router: Router
  ) {}


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {
    this.cargarDashboard();
  }


  // =========================================================
  // CAMBIAR TIPO DE ACTIVO
  // =========================================================

  cambiarTipoActivo(
    tipo: 'TODOS' | 'VEHICULOS' | 'MAQUINARIA'
  ): void {

    this.tipoActivo = tipo;

    // Cuando cambia el tipo, volvemos a mostrar todos
    // los activos de ese tipo.
    this.activoSeleccionado = 'TODOS';

    this.cargarDashboard();
  }


  // =========================================================
  // CAMBIAR PERIODO
  // =========================================================

  cambiarPeriodo(): void {
    this.cargarDashboard();
  }


  // =========================================================
  // CAMBIAR ACTIVO
  // =========================================================

  cambiarActivo(): void {

    if (this.activoSeleccionado === 'TODOS') {

      this.tipoActivo = 'TODOS';

    } else {

      const tipo = this.activoSeleccionado.split('-')[0];

      this.tipoActivo = tipo === 'VEHICULO'
        ? 'VEHICULOS'
        : 'MAQUINARIA';
    }

    this.cargarDashboard();
  }


  // =========================================================
  // CAMBIAR INDICADOR DEL RANKING
  // =========================================================

  cambiarRanking(): void {
    this.cargarDashboard();
  }


  // =========================================================
  // NAVEGACIÓN A MÓDULOS RELACIONADOS
  // =========================================================

  irA(ruta: string): void {
    this.router.navigate(['/dashboard', ruta]);
  }


  // =========================================================
  // ESTADO DE RENDIMIENTO (TANQUEO)
  // =========================================================

  estadoRendimientoTexto(estado: string): string {

    switch (estado) {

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


  estadoRendimientoClass(estado: string): string {

    switch (estado) {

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


  // =========================================================
  // ACTUALIZAR DASHBOARD
  // =========================================================

  actualizarDashboard(): void {
    this.cargarDashboard();
  }


  // =========================================================
  // CARGAR DASHBOARD
  // =========================================================

  cargarDashboard(): void {

    this.cargando = true;
    this.error = '';

    const activoTipo = this.activoSeleccionado === 'TODOS'
      ? 'TODOS'
      : this.activoSeleccionado.split('-')[0];

    const activoId = this.activoSeleccionado === 'TODOS'
      ? 'TODOS'
      : this.activoSeleccionado.split('-')[1];

    this.analiticaService
      .obtenerDashboard(
        this.periodoSeleccionado,
        this.tipoActivo,
        activoId,
        this.rankingSeleccionado,
        activoTipo
      )
      .subscribe({

        next: (respuesta) => {

          console.log('Respuesta analítica:', respuesta);

          this.procesarRespuesta(respuesta);

          this.cargando = false;

          this.actualizarFecha();

        },

        error: (error) => {

          console.error(
            'Error cargando analítica:',
            error
          );

          this.error =
            error?.error?.message ||
            error?.error?.error ||
            'No fue posible cargar la información de analítica.';

          this.cargando = false;

        }

      });
  }


  // =========================================================
  // PROCESAR RESPUESTA
  // =========================================================

  private procesarRespuesta(respuesta: any): void {

    if (!respuesta) {
      return;
    }

    const activoTipoSeleccionado =
      this.activoSeleccionado !== 'TODOS'
        ? this.activoSeleccionado.split('-')[0]
        : null;

    const activoIdSeleccionado =
      this.activoSeleccionado !== 'TODOS'
        ? Number(this.activoSeleccionado.split('-')[1])
        : null;


    // =======================================================
    // ACTIVOS
    // =======================================================

    if (respuesta.activos) {

      this.activos = respuesta.activos;

      // Angular puede reiniciar el valor visual del select cuando
      // se reconstruyen las opciones. Se sincroniza con el modelo
      // para conservar el activo seleccionado.
      setTimeout(() => {

        if (this.assetSelect) {
          this.assetSelect.nativeElement.value =
            this.activoSeleccionado;
        }
      });
    }


    // =======================================================
    // MÉTRICAS
    // =======================================================

    if (respuesta.metricas) {

      this.metricas = {
        ...this.metricas,
        ...respuesta.metricas
      };

    }


    // =======================================================
    // COMBUSTIBLE
    // =======================================================

    if (respuesta.consumoCombustible) {

      this.consumoCombustible =
        respuesta.consumoCombustible;

      if (activoTipoSeleccionado === 'VEHICULO') {
        this.consumoCombustible = this.consumoCombustible.filter(
          (item) => String(item.unidad || '').includes('km')
        );
      } else if (activoTipoSeleccionado === 'MAQUINARIA') {
        this.consumoCombustible = this.consumoCombustible.filter(
          (item) => String(item.unidad || '').includes('h')
        );
      }
    }


    // =======================================================
    // RENDIMIENTO
    // =======================================================

    if (respuesta.rendimientoActivos) {

      this.rendimientoActivos =
        respuesta.rendimientoActivos;

      if (activoTipoSeleccionado === 'VEHICULO') {
        this.rendimientoActivos = this.rendimientoActivos.filter(
          (activo) => activo.unidad === 'km'
        );
      } else if (activoTipoSeleccionado === 'MAQUINARIA') {
        this.rendimientoActivos = this.rendimientoActivos.filter(
          (activo) => activo.unidad === 'h'
        );
      }
    }


    // =======================================================
    // COSTOS
    // =======================================================

    if (respuesta.costos) {

      this.costos = {
        ...this.costos,
        ...respuesta.costos
      };

    }


    // =======================================================
    // MANTENIMIENTO
    // =======================================================

    if (respuesta.mantenimiento) {

      this.mantenimiento = {
        ...this.mantenimiento,
        ...respuesta.mantenimiento
      };

    }


    // =======================================================
    // ALERTAS DE MANTENIMIENTO
    // =======================================================

    if (respuesta.alertasMantenimiento) {

      this.alertasMantenimiento =
        respuesta.alertasMantenimiento;

    }


    // =======================================================
    // OPERACIÓN
    // =======================================================

    if (respuesta.operacion) {

      this.operacion = {
        ...this.operacion,
        ...respuesta.operacion
      };

    }


    // =======================================================
    // RENTABILIDAD
    // =======================================================

    if (respuesta.rentabilidad) {

      this.rentabilidad = {
        ...this.rentabilidad,
        ...respuesta.rentabilidad
      };

    }


    // =======================================================
    // INSPECCIONES
    // =======================================================

    if (respuesta.inspecciones) {

      this.inspecciones = {
        ...this.inspecciones,
        ...respuesta.inspecciones
      };

    }


    // =======================================================
    // RANKINGS
    // =======================================================

    if (respuesta.rankingMejores) {

      this.rankingMejores =
        respuesta.rankingMejores;

    }

    if (respuesta.rankingPeores) {

      this.rankingPeores =
        respuesta.rankingPeores;

    }

    if (activoIdSeleccionado) {

      this.rankingMejores = this.rankingMejores.filter(
        (activo) => Number(activo.id) === activoIdSeleccionado
      );

      this.rankingPeores = this.rankingPeores.filter(
        (activo) => Number(activo.id) === activoIdSeleccionado
      );
    }


    // =======================================================
    // ÚLTIMAS ALERTAS
    // =======================================================

    if (respuesta.ultimasAlertas) {

      this.ultimasAlertas =
        respuesta.ultimasAlertas;

    }


    // =======================================================
    // GRÁFICA KM
    // =======================================================

    if (respuesta.graficaKm) {

      this.graficaKm =
        respuesta.graficaKm;

    }


    // =======================================================
    // TANQUEO REAL
    // =======================================================

    if (respuesta.tanqueo) {

      this.tanqueo = {
        ...this.tanqueo,
        ...respuesta.tanqueo,
        resumen: {
          ...this.tanqueo.resumen,
          ...(respuesta.tanqueo.resumen || {})
        }
      };

      if (activoTipoSeleccionado) {
        this.tanqueo.por_activo = (
          this.tanqueo.por_activo || []
        ).filter(
          (item) => item.tipo_activo === activoTipoSeleccionado
        );
      }
    }


    // =======================================================
    // COMBUSTIBLE
    // =======================================================

    if (respuesta.combustible) {

      this.combustible = {
        ...this.combustible,
        ...respuesta.combustible
      };

    }


    this.construirGraficaKm();

  }


  // =========================================================
  // GRÁFICA REAL DE KILÓMETROS
  // =========================================================

  private construirGraficaKm(): void {

    const datos = (this.graficaKm || []).map((d) => ({
      fecha: d.fecha,
      valor: Number(d.valor) || 0
    }));

    if (!datos.length) {

      this.chartPuntos = '';
      this.chartArea = '';
      this.chartMax = 0;
      this.chartYLabels = [0, 0, 0, 0, 0];
      this.chartXLabels = [];
      return;
    }

    const max = Math.max(
      ...datos.map((d) => d.valor),
      0
    );

    if (max <= 0) {

      this.chartPuntos = '';
      this.chartArea = '';
      this.chartMax = 0;
      this.chartYLabels = [0, 0, 0, 0, 0];
      this.chartXLabels = [];
      return;
    }

    const escala = max;

    const ancho = 600;
    const alto = 220;
    const margenSuperior = 20;

    const paso = datos.length > 1
      ? ancho / (datos.length - 1)
      : ancho;

    const puntos = datos.map((d, i) => {

      const x = datos.length > 1
        ? i * paso
        : ancho / 2;

      const y = (
        alto -
        margenSuperior -
        (d.valor / escala) * (alto - margenSuperior * 2)
      );

      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    this.chartPuntos = puntos.join(' ');

    this.chartArea = (
      `M0,${alto} ` +
      puntos.map((p) => `L${p}`).join(' ') +
      ` L${ancho},${alto} Z`
    );

    this.chartMax = max;

    this.chartYLabels = [
      max,
      max * 0.75,
      max * 0.5,
      max * 0.25,
      0
    ];

    const cantidadEtiquetas = Math.min(7, datos.length);

    const indices: number[] = [];

    for (let i = 0; i < cantidadEtiquetas; i++) {

      const indice = Math.round(
        i * (datos.length - 1) / Math.max(cantidadEtiquetas - 1, 1)
      );

      if (!indices.includes(indice)) {
        indices.push(indice);
      }
    }

    this.chartXLabels = indices.map((indice) => {

      const fecha = new Date(
        `${datos[indice].fecha}T00:00:00`
      );

      if (isNaN(fecha.getTime())) {
        return datos[indice].fecha;
      }

      return fecha.toLocaleDateString('es-CO', {
        day: '2-digit',
        month: '2-digit'
      });
    });

  }


  // =========================================================
  // FECHA ACTUALIZACIÓN
  // =========================================================

  private actualizarFecha(): void {

    const ahora = new Date();

    this.ultimaActualizacion =
      ahora.toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }) +
      ' - ' +
      ahora.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit'
      });
  }

}