import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss']
})
export class PaginationComponent {

  @Input() total = 0;
  @Input() page = 1;
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 25, 50, 100];

  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.total / Math.max(1, this.pageSize))
    );
  }

  get paginaActual(): number {
    return Math.min(
      Math.max(1, this.page),
      this.totalPaginas
    );
  }

  get inicio(): number {
    return this.total === 0
      ? 0
      : (this.paginaActual - 1) * this.pageSize + 1;
  }

  get fin(): number {
    return Math.min(
      this.total,
      this.paginaActual * this.pageSize
    );
  }

  get paginas(): Array<number | string> {
    const total = this.totalPaginas;
    const actual = this.paginaActual;

    if (total <= 7) {
      return Array.from(
        { length: total },
        (_, index) => index + 1
      );
    }

    const set = new Set<number>([
      1,
      total,
      actual,
      actual - 1,
      actual + 1
    ]);

    const ordenadas = Array.from(set)
      .filter((p) => p >= 1 && p <= total)
      .sort((a, b) => a - b);

    const resultado: Array<number | string> = [];
    let anterior = 0;

    ordenadas.forEach((p) => {
      if (anterior && p - anterior > 1) {
        resultado.push('...');
      }

      resultado.push(p);
      anterior = p;
    });

    return resultado;
  }

  cambiarPagina(pagina: number): void {
    const destino = Math.min(
      Math.max(1, pagina),
      this.totalPaginas
    );

    if (destino !== this.paginaActual) {
      this.pageChange.emit(destino);
    }
  }

  cambiarTamanio(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const tamanio = Number(select.value);

    if (!tamanio) {
      return;
    }

    this.pageSizeChange.emit(tamanio);
    this.pageChange.emit(1);
  }
}
