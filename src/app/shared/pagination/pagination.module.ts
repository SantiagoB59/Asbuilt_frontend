import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PaginationComponent } from './pagination.component';
import { PaginatePipe } from './paginate.pipe';

@NgModule({
  declarations: [
    PaginationComponent,
    PaginatePipe
  ],
  imports: [
    CommonModule
  ],
  exports: [
    PaginationComponent,
    PaginatePipe
  ]
})
export class PaginationModule { }
