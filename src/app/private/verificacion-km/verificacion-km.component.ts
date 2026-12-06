import { Component, OnInit } from '@angular/core';
import { VehiculoService } from 'src/app/services/vehiculo.service';
import { Location } from '@angular/common';
@Component({
  selector: 'app-verificacion-km',
  templateUrl: './verificacion-km.component.html',
  styleUrls: ['./verificacion-km.component.scss']
})
export class VerificacionKmComponent implements OnInit {

  vehiculos: any[] = [];
  loading = false;
  mensaje = '';
  tipoMensaje: 'success' | 'error' | 'warning' = 'success';


  constructor(
    private vehiculoService: VehiculoService, private location: Location
  ) { }

  ngOnInit(): void {
    this.cargarVehiculos();
  }



  mostrarMensaje(
    texto: string,
    tipo: 'success' | 'error' | 'warning'
  ) {

    this.mensaje = texto;
    this.tipoMensaje = tipo;

    setTimeout(() => {
      this.mensaje = '';
    }, 4000);

  }

  cargarVehiculos() {

    this.loading = true;

    this.vehiculoService.getVehiculosVerificacionKm()
      .subscribe({
        next: (resp) => {
          this.vehiculos = resp.map(v => ({
            ...v,
            nuevoKm: v.km_actual
          }));
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });

  }


  guardar(v: any) {

    if (!v.nuevoKm) {

      this.mostrarMensaje(
        'Debe ingresar el kilometraje del vehículo.',
        'warning'
      );

      return;
    }

    const kmActual = Number(v.km_estimado ?? v.km_actual ?? 0);
    const kmNuevo = Number(v.nuevoKm);

    const confirmado = confirm(
      `Vas a actualizar el kilometraje de ${v.placa}:\n\n` +
      `Actual: ${kmActual.toLocaleString()} km\n` +
      `Nuevo: ${kmNuevo.toLocaleString()} km\n\n` +
      'Si el valor es normal se aplicará de inmediato. Si es muy atípico, ' +
      'quedará marcado en Anomalías de lecturas para revisión.\n\n' +
      '¿Confirmas el cambio?'
    );

    if (!confirmado) {
      return;
    }

    this.vehiculoService
      .actualizarKm(v.placa, kmNuevo)
      .subscribe({

        next: (resp: any) => {

          if (resp?.anomalia) {
            this.mostrarMensaje(
              'Kilometraje actualizado. La lectura fue marcada como atípica; ' +
              'puedes revisarla en Anomalías de lecturas.',
              'warning'
            );
          } else {
            this.mostrarMensaje(
              'Kilometraje actualizado correctamente.',
              'success'
            );
          }

          this.cargarVehiculos();

        },

        error: () => {

          this.mostrarMensaje(
            'No fue posible actualizar el kilometraje.',
            'error'
          );

        }

      });

  }

  volver(): void {
    this.location.back();
  }

}