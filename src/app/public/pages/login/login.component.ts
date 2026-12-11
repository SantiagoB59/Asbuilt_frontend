import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { VehiculoService } from 'src/app/services/vehiculo.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {

  loginForm: FormGroup;
  isLoginFailed = false;
  isLoading = false;
  showPass = false;
currentYear = new Date().getFullYear();
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private vehiculoService: VehiculoService
  ) {
    this.loginForm = this.fb.group({
      username: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.pattern('^[a-zA-Z0-9._-]+$') // 🔥 mejorado
        ]
      ],
      password: ['', Validators.required],
    });
  }

  // 👇 getters
  get username() {
    return this.loginForm.get('username');
  }

  get password() {
    return this.loginForm.get('password');
  }

  togglePassword() {
    this.showPass = !this.showPass;
  }

  onSubmit() {

    this.isLoginFailed = false;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const { username, password } = this.loginForm.value;

    this.authService.login(username, password)
      .subscribe({

        next: (res) => {

          if (!res?.token) {
            this.isLoginFailed = true;
            this.isLoading = false;
            return;
          }

          const usuario = this.authService.getUser();

          switch (usuario?.rol?.toLowerCase()) {

            case 'operador':

              this.router.navigate(['/dashboard/preoperacional']);
              break;

            case 'mecanico':

              this.router.navigate(['/dashboard/mantenimientos']);
              break;

            case 'supervisor':

              this.router.navigate(['/dashboard/analitica']);
              // this.verificarKmPendientes();
              break;

            case 'admin':

              this.router.navigate(['/dashboard/analitica']);
              // this.verificarKmPendientes();
              break;

            default:

              this.router.navigate(['/dashboard/analitica']);
              break;
          }

          // Se mantiene el indicador visible mientras Angular
          // termina de construir la vista de analítica.
          setTimeout(() => {
            this.isLoading = false;
          }, 900);

        },

        error: () => {
          this.isLoginFailed = true;
          this.isLoading = false;
        }

      });

  }
  verificarKmPendientes() {
    this.vehiculoService.getVehiculosVerificacionKm().subscribe({
      next: (res: any[]) => {

        if (res.length > 0) {
          // SOLO ALERTA o bandera global
          alert(`⚠ Hay ${res.length} vehículos pendientes de verificación de km`);
        }

      },
      error: (err: any) => {
        console.error(err);
      }
    });
  }
}