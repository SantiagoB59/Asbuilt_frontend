import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit
} from '@angular/core';

import {
  NavigationEnd,
  Router
} from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from 'src/app/services/auth.service';

interface AdminMenuItem {
  key: string;
  label: string;
  icon: string;
  route: string;
  roles: string[];
}

interface AdminMenuGroup {
  key: string;
  label: string;
  icon: string;
  roles: string[];
  children: AdminMenuItem[];
}

const ADMIN_GROUPS: AdminMenuGroup[] = [
  {
    key: 'panel',
    label: 'Panel',
    icon: 'fas fa-gauge-high',
    roles: ['admin', 'administrador', 'supervisor'],
    children: [
      {
        key: 'panel_preoperacional',
        label: 'Panel Preoperacional',
        icon: 'fas fa-user-cog',
        route: '/dashboard/preoperacional-admin',
        roles: ['admin', 'administrador']
      },
      {
        key: 'control-diario-admin',
        label: 'Control del Facturero',
        icon: 'fas fa-map-marked-alt',
        route: '/dashboard/control-diario-admin',
        roles: ['admin', 'administrador']
      },
      {
        key: 'tanqueo-admin',
        label: 'Control de Tanqueos',
        icon: 'fas fa-gas-pump',
        route: '/dashboard/tanqueo-admin',
        roles: ['admin', 'administrador', 'supervisor']
      },
      {
        key: 'asociaciones-vehiculos',
        label: 'Asociar cabezote / no automotor',
        icon: 'fas fa-truck-moving',
        route: '/dashboard/asociaciones-vehiculos',
        roles: ['admin', 'administrador', 'supervisor']
      }
    ]
  },
  {
    key: 'configuracion',
    label: 'Configuración',
    icon: 'fas fa-sliders-h',
    roles: ['admin', 'administrador'],
    children: [
      {
        key: 'vehiculos',
        label: 'Crear Vehículos',
        icon: 'fas fa-bus',
        route: '/dashboard/vehiculos',
        roles: ['admin', 'administrador']
      },
      {
        key: 'maquinaria',
        label: 'Crear Maquinaria',
        icon: 'fas fa-cogs',
        route: '/dashboard/maquinaria',
        roles: ['admin', 'administrador']
      },
      {
        key: 'plan-items',
        label: 'Crear Mantenimientos',
        icon: 'fas fa-list',
        route: '/dashboard/plan-items',
        roles: ['admin', 'administrador']
      },
      {
        key: 'usuarios',
        label: 'Crear Usuarios',
        icon: 'fas fa-users',
        route: '/dashboard/usuarios',
        roles: ['admin', 'administrador']
      },
      {
        key: 'consorcios',
        label: 'Consorcios',
        icon: 'fas fa-building',
        route: '/dashboard/consorcios',
        roles: ['admin', 'administrador', 'supervisor']
      }
    ]
  },
  {
    key: 'asignaciones',
    label: 'Asignaciones',
    icon: 'fas fa-user-cog',
    roles: ['admin', 'administrador'],
    children: [
      {
        key: 'activo-operador',
        label: 'Asignar vehículos / operadores',
        icon: 'fas fa-link',
        route: '/dashboard/activo-operador',
        roles: ['admin', 'administrador']
      }
    ]
  },
  {
    key: 'reportes',
    label: 'Reportes',
    icon: 'fas fa-chart-line',
    roles: ['admin', 'administrador', 'supervisor'],
    children: [
      {
        key: 'reportes-preoperacionales',
        label: 'Reportes Preoperacionales',
        icon: 'fas fa-file-alt',
        route: '/dashboard/reportes-preoperacionales',
        roles: ['admin', 'administrador']
      },
      {
        key: 'reportes',
        label: 'Reportes',
        icon: 'fas fa-file-excel',
        route: '/dashboard/reportes',
        roles: ['admin', 'administrador', 'supervisor']
      },
      {
        key: 'analitica',
        label: 'Analítica',
        icon: 'fas fa-chart-line',
        route: '/dashboard/analitica',
        roles: ['admin', 'administrador']
      }
    ]
  }
];

@Component({
  selector: 'app-admin-nav',
  templateUrl: './admin-nav.component.html',
  styleUrls: ['./admin-nav.component.scss']
})
export class AdminNavComponent implements OnInit, OnDestroy {

  esAdmin = false;
  rol = '';
  menuVisible: AdminMenuGroup[] = [];

  openMenu: string | null = null;
  activeGroupKey: string | null = null;
  activeItemKey: string | null = null;

  private routerSubscription?: Subscription;

  constructor(
    private router: Router,
    private authService: AuthService,
    private elementRef: ElementRef<HTMLElement>
  ) { }

  ngOnInit(): void {
    this.cargarMenu();

    this.routerSubscription = this.router.events.subscribe(
      (event) => {
        if (event instanceof NavigationEnd) {
          this.setActiveByUrl(event.urlAfterRedirects);
          this.openMenu = null;
        }
      }
    );

    this.setActiveByUrl(this.router.url);
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  isGroupActive(group: AdminMenuGroup): boolean {
    return this.activeGroupKey === group.key;
  }

  isItemActive(item: AdminMenuItem): boolean {
    return this.activeItemKey === item.key;
  }

  toggleGroup(group: AdminMenuGroup): void {
    this.openMenu =
      this.openMenu === group.key
        ? null
        : group.key;
  }

  navegar(item: AdminMenuItem): void {
    this.openMenu = null;
    this.router.navigate([item.route]);
  }

  @HostListener('document:click', ['$event'])
  cerrarAlHacerClicFuera(event: MouseEvent): void {
    const target = event.target as Node | null;

    if (
      target
      && !this.elementRef.nativeElement.contains(target)
    ) {
      this.openMenu = null;
    }
  }

  private cargarMenu(): void {
    const usuario = this.authService.getUser();

    this.rol = (
      usuario?.rol || ''
    ).toString().toLowerCase().trim();

    this.esAdmin = [
      'admin',
      'administrador',
      'supervisor'
    ].includes(this.rol);

    if (!this.esAdmin) {
      this.menuVisible = [];
      return;
    }

    this.menuVisible = ADMIN_GROUPS
      .filter((group) => group.roles.includes(this.rol))
      .map((group) => ({
        ...group,
        children: group.children.filter(
          (child) => child.roles.includes(this.rol)
        )
      }))
      .filter((group) => group.children.length > 0);
  }

  private setActiveByUrl(url: string): void {
    const items = this.menuVisible.flatMap((group) =>
      group.children.map((child) => ({
        ...child,
        groupKey: group.key
      }))
    );

    const ordenados = [...items].sort(
      (a, b) => b.route.length - a.route.length
    );

    const match = ordenados.find(
      (item) => url.startsWith(item.route)
    );

    if (!match) {
      this.activeGroupKey = null;
      this.activeItemKey = null;
      return;
    }

    this.activeGroupKey = match.groupKey;
    this.activeItemKey = match.key;
  }
}
