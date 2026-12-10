import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'paginate'
})
export class PaginatePipe implements PipeTransform {

  transform(
    items: any[] | null | undefined,
    page: number = 1,
    pageSize: number = 10
  ): any[] {

    if (!Array.isArray(items)) {
      return [];
    }

    const tamanio = Math.max(1, Number(pageSize) || 10);
    const totalPaginas = Math.max(
      1,
      Math.ceil(items.length / tamanio)
    );

    const actual = Math.min(
      Math.max(1, Number(page) || 1),
      totalPaginas
    );

    const inicio = (actual - 1) * tamanio;

    return items.slice(inicio, inicio + tamanio);
  }
}
