import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivateRoutingModule } from './private-routing.module';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http'; // 🔥 IMPORTANTE

import { GoogleMapsModule } from '@angular/google-maps';

// COMPONENTES
import { DashboardComponent } from './dashboard/dashboard.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { VehiculosComponent } from './vehiculos/vehiculos.component';
import { TopbarComponent } from './topbar/topbar.component';
import { MantenimientosComponent } from './mantenimientos/mantenimientos.component';
import { MantenimientoPlanComponent } from './mantenimiento-plan/mantenimiento-plan.component';
import { FlotaComponent } from './flota/flota.component';
import { PrivateLayoutComponent } from './private-layout/private-layout.component';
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
import { AlertasFlotantesComponent } from './alertas-flotantes/alertas-flotantes.component';
import { ControlDiarioComponent } from './control-diario/control-diario.component';
import { ControlDiarioAdminComponent } from './control-diario-admin/control-diario-admin.component';
import { TanqueoComponent } from './tanqueo/tanqueo.component';
import { ConsorciosComponent } from './consorcios/consorcios.component';
import { AsociacionesVehiculosComponent } from './asociaciones-vehiculos/asociaciones-vehiculos.component';
import { AdminNavComponent } from './admin-nav/admin-nav.component';
import { PaginationModule } from '../shared/pagination/pagination.module';

@NgModule({
  declarations: [
    DashboardComponent,
    SidebarComponent,
    VehiculosComponent,
    TopbarComponent,
    MantenimientosComponent,
    MantenimientoPlanComponent,
    FlotaComponent,
    PrivateLayoutComponent,
    MapaComponent,
    MaquinariaComponent,
    PlanItemComponent,
    ViajesComponent,
    AlertasComponent,
    ReportesComponent,
    InspeccionMensualComponent,
    VerificacionKmModalComponent,
    VerificacionKmComponent,
    MantenimientosMaquinariaComponent,
    PreoperacionalComponent,
    ActivoOperadorComponent,
    UsuariosComponent,
    PreoperacionalAdminComponent,
    ReportesPreoperacionalesComponent,
    AnaliticaComponent,
    AlertasFlotantesComponent,
    ControlDiarioComponent,
    ControlDiarioAdminComponent,
    TanqueoComponent,
    ConsorciosComponent,
    AsociacionesVehiculosComponent,
    AdminNavComponent
  ],
  imports: [
    CommonModule,
    PrivateRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule,
    PaginationModule
  ]
})
export class PrivateModule { }