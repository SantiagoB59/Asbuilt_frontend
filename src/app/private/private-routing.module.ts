import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../guards/auth.guard';
import { RoleGuard } from '../guards/role.guard';

import { PrivateLayoutComponent } from './private-layout/private-layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { VehiculosComponent } from './vehiculos/vehiculos.component';
import { MantenimientosComponent } from './mantenimientos/mantenimientos.component';
import { MantenimientoPlanComponent } from './mantenimiento-plan/mantenimiento-plan.component';
import { FlotaComponent } from './flota/flota.component';
import { MapaComponent } from './mapa/mapa.component';
import { MaquinariaComponent } from './maquinaria/maquinaria.component';
import { PlanItemComponent } from './plan-item/plan-item.component';
import { ViajesComponent } from './viajes/viajes.component';
import { AlertasComponent } from './alertas/alertas.component';
import { ReportesComponent } from './reportes/reportes.component';
import { InspeccionMensualComponent } from './inspeccion-mensual/inspeccion-mensual.component';
import { VerificacionKmModalComponent } from './verificacion-km-modal/verificacion-km-modal.component';
import { VerificacionKmComponent } from './verificacion-km/verificacion-km.component';
import { MantenimientosMaquinariaComponent } from './mantenimientos-maquinaria/mantenimientos-maquinaria.component';
import { PreoperacionalComponent } from './preoperacional/preoperacional.component';
import { ActivoOperadorComponent } from './activo-operador/activo-operador.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { PreoperacionalAdminComponent } from './preoperacional-admin/preoperacional-admin.component';
import { ReportesPreoperacionalesComponent } from './reportes-preoperacionales/reportes-preoperacionales.component';
import { AnaliticaComponent } from './analitica/analitica.component';
import { ControlDiarioComponent } from './control-diario/control-diario.component';
import { ControlDiarioAdminComponent } from './control-diario-admin/control-diario-admin.component';
import { TanqueoComponent } from './tanqueo/tanqueo.component';
import { ConsorciosComponent } from './consorcios/consorcios.component';
import { AsociacionesVehiculosComponent } from './asociaciones-vehiculos/asociaciones-vehiculos.component';

const routes: Routes = [
  {
    path: '',
    component: PrivateLayoutComponent,
    canActivate: [AuthGuard],       // ← Guard solo aquí, se hereda a los hijos
    children: [

      { path: '', redirectTo: 'analitica', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'vehiculos', component: VehiculosComponent },
      { path: 'maquinaria', component: MaquinariaComponent },
      { path: 'mantenimientos', component: MantenimientosComponent, canActivate: [RoleGuard], data: { roles: ['admin', 'administrador', 'supervisor', 'mecanico'] } },
      { path: 'mantenimiento-plan/:vehiculoId', component: MantenimientoPlanComponent, canActivate: [RoleGuard], data: { roles: ['admin', 'administrador', 'supervisor', 'mecanico'] } },
      { path: 'flota', component: FlotaComponent, canActivate: [RoleGuard], data: { roles: ['admin', 'administrador', 'supervisor'] } },
      { path: 'mapa', component: MapaComponent },
      { path: 'plan-items', component: PlanItemComponent, canActivate: [RoleGuard], data: { roles: ['admin', 'administrador', 'supervisor'] } },
      { path: 'mantenimiento-plan/:tipo/:id', component: MantenimientoPlanComponent, canActivate: [RoleGuard], data: { roles: ['admin', 'administrador', 'supervisor', 'mecanico'] } },
      { path: 'viajes', component: ViajesComponent },
      { path: 'alertas', component: AlertasComponent },
      { path: 'reportes', component: ReportesComponent },
      {path: 'inspeccion-mensual/:tipo/:id',component: InspeccionMensualComponent},
      { path: 'verificacion-km', component: VerificacionKmComponent },
      { path: 'mantenimiento-maquinaria', component: MantenimientosMaquinariaComponent, canActivate: [RoleGuard], data: { roles: ['admin', 'administrador', 'supervisor', 'mecanico'] } },
      { path: 'preoperacional',component: PreoperacionalComponent},
      { path: 'activo-operador', component: ActivoOperadorComponent },
      {path: 'usuarios', component: UsuariosComponent},
      {path: 'preoperacional-admin', component: PreoperacionalAdminComponent},
      {path: 'reportes-preoperacionales', component: ReportesPreoperacionalesComponent},
      {path: 'analitica', component: AnaliticaComponent},
      {path: 'control-diario', component: ControlDiarioComponent},
      {path: 'control-diario-admin',component: ControlDiarioAdminComponent},
      {path: 'tanqueo', component: TanqueoComponent},
      {path: 'tanqueo-admin', component: TanqueoComponent},
      {path: 'asociaciones-vehiculos', component: AsociacionesVehiculosComponent},
      {path: 'consorcios', component: ConsorciosComponent}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PrivateRoutingModule { }