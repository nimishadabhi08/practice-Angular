import { NgModule } from '@angular/core';
import { NgTableFilteringDirective } from './table-filtering.directive';

@NgModule({
    exports: [NgTableFilteringDirective],
    declarations: [NgTableFilteringDirective],
})
export class TableFilteringModule { }
