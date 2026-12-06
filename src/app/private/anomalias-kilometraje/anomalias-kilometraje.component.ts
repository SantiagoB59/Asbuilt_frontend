import { Component, OnInit } from '@angular/core';
import { VehiculoService } from 'src/app/services/vehiculo.service';
import { MaquinariaService } from 'src/app/services/maquinaria.service';
import { ToastService } from 'src/app/shared/toast/toast.service';

type TipoActivo = 'VEHICULO' | 'MAQUINARIA';

@Component({
  selector: 'app-anomalias-kilometraje',
  templateUrl: './anomalias-kilometraje.component.html',
  styleUrls: ['./anomalias-kilometraje.component.scss']
})
export class AnomaliasKilometrajeComponent implements OnInit {

  tipoActivo: TipoActivo = 'VEHICULO';

  filtros = {
    texto: '',
    estado: 'ANOMALO',
    desde: '',
    hasta: ''
  };

  registros: any[] = [];
  cargando = false;
  error = '';

  constructor(
    private vehiculoService: VehiculoService,
    private maquinariaService: MaquinariaService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cambiarTab(tipo: TipoActivo): void {
    if (this.tipoActivo === tipo) {
      return;
    }

    this.tipoActivo = tipo;
    this.registros = [];
    this.error = '';
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';

    if (this.tipoActivo === 'VEHICULO') {
      this.vehiculoService.listarVerificacionesKm({
        placa: this.filtros.texto,
        estado: this.filtros.estado,
        desde: this.filtros.desde,
        hasta: this.filtros.hasta
      }).subscribe({
        next: (data) => {
          this.registros = data || [];
          this.cargando = false;
        },
        error: (err) => {
          this.error = err?.error?.error || 'No fue posible cargar el historial de kilometraje.';
          this.cargando = false;
        }
      });
      return;
    }

    this.maquinariaService.listarHorasAnomalias({
      codigo: this.filtros.texto,
      estado: this.filtros.estado,
      desde: this.filtros.desde,
      hasta: this.filtros.hasta
    }).subscribe({
      next: (data) => {
        this.registros = data || [];
        this.cargando = false;
      },
      error: (err) => {
        this.error = err?.error?.error || 'No fue posible cargar el historial de horómetro.';
        this.cargando = false;
      }
    });
  }

  limpiar(): void {
    this.filtros = {
      texto: '',
      estado: 'ANOMALO',
      desde: '',
      hasta: ''
    };
    this.cargar();
  }

  aprobar(registro: any): void {
    const activo = this.nombreActivo(registro);

    const ok = confirm(
      `¿Aprobar la lectura de ${activo}?\n\n` +
      `Valor registrado: ${this.valorNuevo(registro)} ${this.unidad()}\n` +
      `Motivo de la alerta: ${registro.motivo_anomalia || 'Lectura atípica'}\n\n` +
      'La lectura se aplicará al activo y se recalculará su ciclo.'
    );

    if (!ok) {
      return;
    }

    const peticion = this.tipoActivo === 'VEHICULO'
      ? this.vehiculoService.aprobarVerificacionKm(registro.id)
      : this.maquinariaService.aprobarHorasAnomalia(registro.id);

    peticion.subscribe({
      next: () => {
        this.toast.success('Lectura aprobada y aplicada correctamente.');
        this.cargar();
      },
      error: (err) => {
        this.toast.error(err?.error?.error || 'No fue posible aprobar la lectura.');
      }
    });
  }

  anular(registro: any): void {
    const motivo = prompt(
      `Motivo de anulación para la lectura #${registro.id} de ${this.nombreActivo(registro)}:`
    );

    if (!motivo || !motivo.trim()) {
      return;
    }

    const peticion = this.tipoActivo === 'VEHICULO'
      ? this.vehiculoService.anularVerificacionKm(registro.id, motivo.trim())
      : this.maquinariaService.anularHorasAnomalia(registro.id, motivo.trim());

    peticion.subscribe({
      next: (resp) => {
        const aplicada = this.tipoActivo === 'VEHICULO'
          ? resp?.aplicada_al_vehiculo
          : resp?.aplicada_a_maquinaria;

        if (aplicada) {
          this.toast.success(
            'Lectura anulada. El valor anterior del activo fue restaurado.'
          );
        } else {
          this.toast.warning(
            'Lectura anulada. El activo ya tiene una lectura posterior, no se modificó su valor actual.'
          );
        }
        this.cargar();
      },
      error: (err) => {
        this.toast.error(err?.error?.error || 'No fue posible anular la lectura.');
      }
    });
  }

  corregir(registro: any): void {
    const esVehiculo = this.tipoActivo === 'VEHICULO';
    const valorActual = esVehiculo ? registro.km_nuevo : registro.horas;

    const valor = prompt(
      `Nuevo valor para ${this.nombreActivo(registro)} ` +
      `(actual del registro: ${valorActual} ${this.unidad()}):`,
      String(valorActual ?? '')
    );

    if (valor === null) {
      return;
    }

    const numero = Number(valor);

    if (!Number.isFinite(numero) || numero < 0) {
      this.toast.warning('Debe ingresar un valor válido y mayor o igual a cero.');
      return;
    }

    const motivo = prompt('Motivo de la corrección:');

    if (!motivo || !motivo.trim()) {
      return;
    }

    const peticion = esVehiculo
      ? this.vehiculoService.corregirVerificacionKm(registro.id, numero, motivo.trim())
      : this.maquinariaService.corregirHorasAnomalia(registro.id, numero, motivo.trim());

    peticion.subscribe({
      next: (resp) => {
        const aplicada = esVehiculo
          ? resp?.aplicada_al_vehiculo
          : resp?.aplicada_a_maquinaria;

        if (aplicada) {
          this.toast.success('Lectura corregida y ciclo de mantenimiento recalculado.');
        } else {
          this.toast.info(
            'Registro corregido en el historial. El activo no se modificó porque la lectura está anulada o tiene una lectura posterior.'
          );
        }
        this.cargar();
      },
      error: (err) => {
        this.toast.error(err?.error?.error || 'No fue posible corregir la lectura.');
      }
    });
  }

  restaurar(registro: any): void {
    const ok = confirm(
      `¿Restaurar la lectura #${registro.id} de ${this.nombreActivo(registro)}? ` +
      'Se volverá a evaluar y, si estaba aplicada, se aplicará nuevamente.'
    );

    if (!ok) {
      return;
    }

    const peticion = this.tipoActivo === 'VEHICULO'
      ? this.vehiculoService.restaurarVerificacionKm(registro.id)
      : this.maquinariaService.restaurarHorasAnomalia(registro.id);

    peticion.subscribe({
      next: (resp) => {
        const aplicada = this.tipoActivo === 'VEHICULO'
          ? resp?.aplicada_al_vehiculo
          : resp?.aplicada_a_maquinaria;

        if (aplicada) {
          this.toast.success('Lectura restaurada y aplicada al activo.');
        } else {
          this.toast.info(
            'Lectura restaurada como anomalía pendiente de revisión. No se aplicó al activo.'
          );
        }
        this.cargar();
      },
      error: (err) => {
        this.toast.error(err?.error?.error || 'No fue posible restaurar la lectura.');
      }
    });
  }

  nombreActivo(registro: any): string {
    return this.tipoActivo === 'VEHICULO'
      ? (registro?.placa || `Vehículo #${registro?.vehiculo_id ?? ''}`)
      : (registro?.codigo || `Maquinaria #${registro?.maquinaria_id ?? ''}`);
  }

  subtituloActivo(registro: any): string {
    if (this.tipoActivo === 'VEHICULO') {
      return [registro?.marca, registro?.linea, registro?.modelo]
        .filter(Boolean)
        .join(' ');
    }
    return [registro?.tipo, registro?.marca, registro?.modelo]
      .filter(Boolean)
      .join(' ');
  }

  valorAnterior(registro: any): number | null {
    return this.tipoActivo === 'VEHICULO'
      ? registro?.km_anterior
      : registro?.lectura_anterior;
  }

  valorNuevo(registro: any): number | null {
    return this.tipoActivo === 'VEHICULO'
      ? registro?.km_nuevo
      : registro?.horas;
  }

  unidad(): string {
    return this.tipoActivo === 'VEHICULO' ? 'km' : 'h';
  }

  fechaRegistro(registro: any): string | null {
    return this.tipoActivo === 'VEHICULO'
      ? registro?.fecha_lectura || registro?.created_at
      : registro?.fecha;
  }

  esAnomalia(registro: any): boolean {
    return Boolean(
      registro?.es_anomalia ||
      registro?.estado === 'ANOMALO'
    );
  }

  claseEstado(registro: any): string {
    if (registro?.anulado) {
      return 'badge badge-anulada';
    }
    if (this.esAnomalia(registro)) {
      if (registro?.aplicada) {
        return 'badge badge-aplicada';
      }
      return 'badge badge-pendiente';
    }
    return 'badge badge-valida';
  }

  textoEstado(registro: any): string {
    if (registro?.anulado) {
      return 'ANULADA';
    }
    if (this.esAnomalia(registro)) {
      return registro?.aplicada ? 'ANÓMALA APLICADA' : 'PENDIENTE';
    }
    return 'VÁLIDA';
  }

  signoDiferencia(valor: number | null): string {
    if (valor === null || valor === undefined) {
      return '-';
    }
    const redondeado = Math.round(valor * 100) / 100;
    return redondeado > 0 ? `+${redondeado}` : String(redondeado);
  }
}
