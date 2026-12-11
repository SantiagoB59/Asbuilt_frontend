import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router
} from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {

    const rolesPermitidos = (
      route.data?.['roles'] || []
    ) as string[];

    if (!rolesPermitidos.length) {
      return true;
    }

    const usuario = this.authService.getUser();

    const rol = (
      usuario?.rol || ''
    ).toString().toLowerCase().trim();

    if (rolesPermitidos.includes(rol)) {
      return true;
    }

    this.router.navigate(['/dashboard/analitica']);

    return false;
  }
}
