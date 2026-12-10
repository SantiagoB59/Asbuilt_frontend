import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { MantenimientoPlanService } from '../../services/mantenimiento-plan.service';
import { VehiculoService } from '../../services/vehiculo.service';
import { MaquinariaService } from '../../services/maquinaria.service';
import { ToastService } from '../../shared/toast/toast.service';

interface PlanVehiculo {

  id: number;

  plan_item_id?: number;

  vehiculo_id?: number;
  maquinaria_id?: number;

  plan_item: any;

  sistema: string;
  nombre: string;
  descripcion: string;
  tipo_mantenimiento: string;

  tipo_control: 'KM' | 'DIAS' | 'HORAS';

  // =========================
  // VEHÍCULO
  // =========================
  frecuencia_valor?: number;
  alerta_valor?: number;
  km_total?: number;
  programado?: any;
  restante?: number;
  ultimo_km?: number;

  // =========================
  // MAQUINARIA
  // =========================
  frecuencia_horas?: number;
  alerta_horas?: number;
  horas_base?: number;
  horas_programadas?: number;
  horas_restantes?: number;
  horometro_actual?: number;

  ultima_horas?: number;
  ultima_fecha?: string;

  estado: string;
}

@Component({
  selector: 'app-mantenimiento-plan',
  templateUrl: './mantenimiento-plan.component.html',
  styleUrls: ['./mantenimiento-plan.component.scss']
})
export class MantenimientoPlanComponent implements OnInit {

  // =========================
  // ROUTE PARAMS
  // =========================

  tipo!: 'vehiculo' | 'maquinaria';

  entityId!: number;

  // =========================
  // DATA
  // =========================

  vehiculo: any = null;

  maquinaria: any = null;

  planes: PlanVehiculo[] = [];

  planItems: any[] = [];

  // =========================
  // MODAL
  // =========================

  showModal = false;

  editandoId: number | null = null;

  get esEdicion(): boolean {
    return this.editandoId !== null;
  }

  // =========================
  // FORM
  // =========================

  plan_item_id = 0;

  tipo_control: 'KM' | 'DIAS' | 'HORAS' = 'KM';

  frecuencia_valor = 0;

  alerta_valor = 0;

  lecturaRealizada: number | null = null;

  fechaRealizado = '';

  notas = '';

  constructor(
    private service: MantenimientoPlanService,
    private vehiculoService: VehiculoService,
    private maquinariaService: MaquinariaService,
    private router: Router,
    private route: ActivatedRoute,
    private toastService: ToastService
  ) {}

  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    // =========================
    // PARAMS
    // =========================

    this.tipo = this.route.snapshot.paramMap.get(
      'tipo'
    ) as 'vehiculo' | 'maquinaria';

    this.entityId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    // =========================
    // VALIDAR
    // =========================

    if (!this.entityId || !this.tipo) {

      this.router.navigate([
        '/dashboard/flota'
      ]);

      return;
    }

    // =========================
    // VEHÍCULO
    // =========================

    if (this.tipo === 'vehiculo') {

      this.cargarVehiculo();

      this.cargarPlanesVehiculo();
    }

    // =========================
    // MAQUINARIA
    // =========================

    if (this.tipo === 'maquinaria') {

      this.cargarMaquinaria();

      this.cargarPlanesMaquinaria();
    }

    // IMPORTANTE:
    // cargarPlanItems() NO se llama aquí.
    //
    // Se llama después de obtener el vehículo
    // o la maquinaria, porque necesitamos conocer
    // su tipo específico.
  }

  // =========================================================
  // VEHÍCULO
  // =========================================================

  cargarVehiculo(): void {

    this.vehiculoService
      .obtenerPorId(this.entityId)
      .subscribe({

        next: (res) => {

          this.vehiculo = res;

          console.log(
            'VEHÍCULO:',
            res
          );

          // Una vez tenemos el vehículo,
          // cargamos solamente los plan items
          // correspondientes a su tipo.
          this.cargarPlanItems();
        },

        error: (err) => {

          console.error(
            'Error cargando vehículo:',
            err
          );
        }
      });
  }

  // =========================================================
  // MAQUINARIA
  // =========================================================

  cargarMaquinaria(): void {

    this.maquinariaService
      .getById(this.entityId)
      .subscribe({

        next: (res) => {

          console.log(
            'MAQUINARIA:',
            res
          );

          this.maquinaria = res;

          // Una vez tenemos la maquinaria,
          // cargamos solamente los plan items
          // correspondientes a su tipo.
          this.cargarPlanItems();
        },

        error: (err) => {

          console.error(
            'Error cargando maquinaria:',
            err
          );
        }
      });
  }

  // =========================================================
  // PLANES VEHÍCULO
  // =========================================================

  cargarPlanesVehiculo(): void {

    this.service
      .getPlanVehiculo(this.entityId)
      .subscribe({

        next: (res) => {

          this.planes = this.normalizarEstados(res);
        },

        error: (err) => {

          console.error(
            'Error cargando planes del vehículo:',
            err
          );
        }
      });
  }

  // =========================================================
  // PLANES MAQUINARIA
  // =========================================================

  cargarPlanesMaquinaria(): void {

    this.service
      .getPlanMaquinaria(this.entityId)
      .subscribe({

        next: (res) => {

          this.planes = this.normalizarEstados(res);
        },

        error: (err) => {

          console.error(
            'Error cargando planes de maquinaria:',
            err
          );
        }
      });
  }

  private normalizarEstados(planes: PlanVehiculo[]): PlanVehiculo[] {

    return (planes || []).map((plan) => {

      const estado = String(
        plan?.estado || ''
      ).trim().toUpperCase();

      if (estado === 'ACTIVO') {
        return {
          ...plan,
          estado: 'PROGRAMADO'
        };
      }

      return plan;
    });
  }

  // =========================================================
  // CATÁLOGO PLAN ITEMS
  // =========================================================

cargarPlanItems(): void {

  // =======================================================
  // VEHÍCULO
  // =======================================================

  if (this.tipo === 'vehiculo') {

    if (!this.vehiculo) {
      console.error(
        'No existe información del vehículo.'
      );
      this.planItems = [];
      return;
    }

    // =====================================================
    // OBTENER TIPO DE VEHÍCULO
    // =====================================================

    const tipoVehiculoId = Number(
      this.vehiculo.tipo_vehiculo_id ??
      this.vehiculo.tipo_vehiculo?.id
    );

    console.log('================================');
    console.log('VEHÍCULO ACTUAL');
    console.log('ID:', this.vehiculo.id);
    console.log('PLACA:', this.vehiculo.placa);
    console.log('TIPO:', this.vehiculo.tipo_vehiculo);
    console.log(
      'TIPO VEHÍCULO ID:',
      tipoVehiculoId
    );
    console.log('================================');

    if (!tipoVehiculoId) {

      console.error(
        'El vehículo no tiene un tipo_vehiculo_id válido.'
      );

      this.planItems = [];

      return;
    }

    // =====================================================
    // CONSULTAR PLANES
    // =====================================================

    this.service
      .getPlanItems(
        'VEHICULO',
        tipoVehiculoId
      )
      .subscribe({

        next: (res) => {

          console.log(
            'PLAN ITEMS RECIBIDOS:',
            res
          );

          // =================================================
          // FILTRAR POR TIPO DE VEHÍCULO
          // =================================================

          this.planItems = res.filter(
            (p: any) => {

              return (
                p.tipo_activo === 'VEHICULO' &&
                Number(p.tipo_vehiculo_id) === tipoVehiculoId
              );

            }
          );

          console.log(
            'PLAN ITEMS PARA ESTE VEHÍCULO:',
            this.planItems
          );

        },

        error: (err) => {

          console.error(
            'Error cargando plan items del vehículo:',
            err
          );

          this.planItems = [];

        }

      });

    return;
  }


  // =======================================================
  // MAQUINARIA
  // =======================================================

  if (this.tipo === 'maquinaria') {

    if (!this.maquinaria) {

      console.error(
        'No existe información de la maquinaria.'
      );

      this.planItems = [];

      return;
    }

    // =====================================================
    // OBTENER TIPO DE MAQUINARIA
    // =====================================================

    const tipoMaquinariaId = Number(
      this.maquinaria.tipo_maquinaria_id ??
      this.maquinaria.tipo_maquinaria?.id
    );

    console.log('================================');
    console.log('MAQUINARIA ACTUAL');
    console.log(
      'ID:',
      this.maquinaria.id
    );
    console.log(
      'CÓDIGO:',
      this.maquinaria.codigo
    );
    console.log(
      'TIPO MAQUINARIA ID:',
      tipoMaquinariaId
    );
    console.log('================================');

    if (!tipoMaquinariaId) {

      console.error(
        'La maquinaria no tiene un tipo_maquinaria_id válido.'
      );

      this.planItems = [];

      return;
    }

    // =====================================================
    // CONSULTAR PLANES
    // =====================================================

    this.service
      .getPlanItems(
        'MAQUINARIA',
        tipoMaquinariaId
      )
      .subscribe({

        next: (res) => {

          console.log(
            'PLAN ITEMS MAQUINARIA RECIBIDOS:',
            res
          );

          // =================================================
          // FILTRAR POR TIPO DE MAQUINARIA
          // =================================================

          this.planItems = res.filter(
            (p: any) => {

              return (
                p.tipo_activo === 'MAQUINARIA' &&
                Number(p.tipo_maquinaria_id) === tipoMaquinariaId
              );

            }
          );

          console.log(
            'PLAN ITEMS PARA ESTA MAQUINARIA:',
            this.planItems
          );

        },

        error: (err) => {

          console.error(
            'Error cargando plan items de maquinaria:',
            err
          );

          this.planItems = [];

        }

      });
  }
}
  // =========================================================
  // MODAL
  // =========================================================

  abrirModal(): void {

    this.editandoId = null;

    this.resetForm();

    if (this.tipo === 'maquinaria') {

      this.tipo_control = 'HORAS';

    } else {

      this.tipo_control = 'KM';
    }

    this.showModal = true;
  }

  cerrarModal(): void {

    this.showModal = false;

    this.editandoId = null;

    this.resetForm();
  }

  // =========================================================
  // EDITAR / ELIMINAR PLAN
  // =========================================================

  editar(plan: PlanVehiculo): void {

    const planItemId = Number(
      plan.plan_item_id ?? plan.plan_item?.id
    );

    this.editandoId = plan.id;

    this.plan_item_id = planItemId || 0;

    this.tipo_control = (
      plan.tipo_control ||
      (this.tipo === 'maquinaria' ? 'HORAS' : 'KM')
    ) as 'KM' | 'DIAS' | 'HORAS';

    this.frecuencia_valor = this.tipo === 'maquinaria'
      ? (plan.frecuencia_horas || 0)
      : (plan.frecuencia_valor || 0);

    this.alerta_valor = this.tipo === 'maquinaria'
      ? (plan.alerta_horas || 0)
      : (plan.alerta_valor || 0);

    this.lecturaRealizada = this.tipo === 'maquinaria'
      ? ((plan as any).ultima_horas ?? null)
      : ((plan as any).ultimo_km ?? null);

    this.fechaRealizado = (
      (plan as any).ultima_fecha || ''
    ).slice(0, 10) || this.fechaHoy();

    this.notas = plan.descripcion || '';

    this.showModal = true;
  }

  eliminar(plan: PlanVehiculo): void {

    const peticion = this.tipo === 'maquinaria'
      ? this.service.eliminarPlanMaquinaria(plan.id)
      : this.service.eliminarPlan(plan.id);

    peticion.subscribe({

      next: () => {

        this.toastService.success(
          'Plan de mantenimiento eliminado.'
        );

        this.cargarPlanes();
      },

      error: (err) => {

        console.error(
          'Error eliminando plan:',
          err
        );

        this.toastService.error(
          err?.error?.error ||
          'No fue posible eliminar el plan.'
        );
      }
    });
  }

  private cargarPlanes(): void {

    if (this.tipo === 'maquinaria') {

      this.cargarPlanesMaquinaria();

    } else {

      this.cargarPlanesVehiculo();
    }
  }

  // =========================================================
  // RESET FORM
  // =========================================================

  private fechaHoy(): string {
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, '0');
    const day = String(hoy.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  resetForm(): void {

    this.plan_item_id = 0;

    this.tipo_control =
      this.tipo === 'maquinaria'
        ? 'HORAS'
        : 'KM';

    this.frecuencia_valor = 0;

    this.alerta_valor = 0;

    this.lecturaRealizada = null;

    this.fechaRealizado = '';

    this.notas = '';
  }

  // =========================================================
  // PLAN SELECCIONADO ES CORRECTIVO
  // =========================================================

  get esPlanCorrectivo(): boolean {

    const plan = this.planItems.find(
      p => p.id == this.plan_item_id
    );

    return String(
      plan?.tipo_mantenimiento || ''
    )
      .trim()
      .toUpperCase() === 'CORRECTIVO';

  }

  // =========================================================
  // CAMBIO PLAN ITEM
  // =========================================================

  onPlanItemChange(): void {

    const plan = this.planItems.find(
      p => p.id == this.plan_item_id
    );

    if (!plan) {

      this.frecuencia_valor = 0;

      this.alerta_valor = 0;

      return;
    }

    // =========================
    // CORRECTIVO: SIN FRECUENCIA
    // =========================

    if (this.esPlanCorrectivo) {

      this.frecuencia_valor = 0;

      this.alerta_valor = 0;

      this.lecturaRealizada = this.tipo === 'maquinaria'
        ? (this.maquinaria?.horometro_actual ?? null)
        : (this.vehiculo?.km_actual ?? null);

      this.fechaRealizado = this.fechaHoy();

      return;
    }

    // =========================
    // TIPO DE CONTROL
    // =========================

    if (this.tipo === 'maquinaria') {

      this.tipo_control = 'HORAS';

    } else {

      this.tipo_control =
        plan.tipo_control || 'KM';
    }

    // =========================
    // FRECUENCIA
    // =========================

    this.frecuencia_valor =
      plan.frecuencia_valor || 0;

    // =========================
    // ALERTA
    // =========================

    this.alerta_valor =
      plan.alerta_valor || 0;
  }

  // =========================================================
  // GUARDAR
  // =========================================================

  guardar(): void {

    // Validación básica
    if (!this.plan_item_id) {

      this.toastService.warning(
        'Debe seleccionar un mantenimiento.'
      );

      return;
    }

    if (!this.esPlanCorrectivo) {

      if (!this.frecuencia_valor || this.frecuencia_valor <= 0) {

        this.toastService.warning(
          'Indique cada cuánto debe realizarse el mantenimiento.'
        );

        return;
      }
    }

    // =======================================================
    // VEHÍCULO
    // =======================================================

    if (this.tipo === 'vehiculo') {

      const data = {

        plan_item_id:
          this.plan_item_id,

        tipo_control:
          this.tipo_control,

        frecuencia_valor:
          this.esPlanCorrectivo
            ? null
            : this.frecuencia_valor,

        alerta_valor:
          this.esPlanCorrectivo
            ? null
            : this.alerta_valor,

        kilometraje_realizado:
          this.esPlanCorrectivo
            ? this.lecturaRealizada
            : undefined,

        fecha_realizado:
          this.esPlanCorrectivo
            ? this.fechaRealizado
            : undefined
      };

      console.log(
        'DATOS PLAN VEHÍCULO:',
        data
      );

      const peticion = this.editandoId
        ? this.service.actualizarPlan(
          this.editandoId,
          data
        )
        : this.service.crearPlan(
          this.entityId,
          data
        );

      peticion.subscribe({

        next: () => {

          this.toastService.success(
            this.esEdicion
              ? 'Plan actualizado correctamente.'
              : 'Plan creado correctamente.'
          );

          this.cerrarModal();

          this.cargarPlanesVehiculo();
        },

        error: (err) => {

          console.error(
            'Error guardando plan del vehículo:',
            err
          );

          this.toastService.error(
            err?.error?.error ||
            'No fue posible guardar el plan.'
          );
        }
      });
    }

    // =======================================================
    // MAQUINARIA
    // =======================================================

    if (this.tipo === 'maquinaria') {

      const data = {

        plan_item_id:
          this.plan_item_id,

        frecuencia_horas:
          this.esPlanCorrectivo
            ? null
            : this.frecuencia_valor,

        alerta_horas:
          this.esPlanCorrectivo
            ? null
            : this.alerta_valor,

        horometro_realizado:
          this.esPlanCorrectivo
            ? this.lecturaRealizada
            : undefined,

        fecha_realizado:
          this.esPlanCorrectivo
            ? this.fechaRealizado
            : undefined
      };

      console.log(
        'DATOS PLAN MAQUINARIA:',
        data
      );

      const peticion = this.editandoId
        ? this.service.actualizarPlanMaquinaria(
          this.editandoId,
          data
        )
        : this.service.crearPlanMaquinaria(
          this.entityId,
          data
        );

      peticion.subscribe({

        next: () => {

          this.toastService.success(
            this.esEdicion
              ? 'Plan actualizado correctamente.'
              : 'Plan creado correctamente.'
          );

          this.cerrarModal();

          this.cargarPlanesMaquinaria();
        },

        error: (err) => {

          console.error(
            'Error guardando plan de maquinaria:',
            err
          );

          this.toastService.error(
            err?.error?.error ||
            'No fue posible guardar el plan.'
          );
        }
      });
    }
  }

  // =========================================================
  // COMPLETAR
  // =========================================================

  completar(id: number): void {

    // =======================================================
    // VEHÍCULO
    // =======================================================

    if (this.tipo === 'vehiculo') {

      this.service
        .completarPlan(id)
        .subscribe({

          next: () => {

            this.cargarPlanesVehiculo();
          },

          error: (err) => {

            console.error(
              'Error completando plan del vehículo:',
              err
            );
          }
        });
    }

    // =======================================================
    // MAQUINARIA
    // =======================================================

    if (this.tipo === 'maquinaria') {

      this.service
        .completarPlanMaquinaria(id)
        .subscribe({

          next: () => {

            this.cargarPlanesMaquinaria();
          },

          error: (err) => {

            console.error(
              'Error completando plan de maquinaria:',
              err
            );
          }
        });
    }
  }

  // =========================================================
  // BADGES
  // =========================================================

  esCorrectivo(plan: any): boolean {
    const tipo = String(
      plan?.tipo_mantenimiento
      || plan?.plan_item?.tipo_mantenimiento
      || ''
    ).trim().toUpperCase();

    return tipo === 'CORRECTIVO' || tipo === 'CR';
  }

  estadoClass(estado: string): string {

    switch (estado) {

      case 'ACTIVO':
        return 'badge-operativo';

      case 'PROGRAMADO':
        return 'badge-programado';

      case 'PENDIENTE':
        return 'badge-taller';

      case 'VENCIDO':
        return 'badge-inactivo';

      default:
        return 'badge-default';
    }
  }

  // =========================================================
  // VOLVER
  // =========================================================

  volver(): void {

    this.router.navigate([
      '/dashboard/flota'
    ]);
  }
}