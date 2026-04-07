import { CommonModule } from '@angular/common';
import { HttpClientJsonpModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { SheetComponent } from './sheet.component';
import { TranslateModule } from '@ngx-translate/core';
import { _translateModule } from '../shared/pipes/Translate/_translate.module';

export const routes: Routes = [
  { path: '', component: SheetComponent, pathMatch: 'full' }
];

@NgModule({
  declarations: [
    SheetComponent
  ],
  imports: [
    CommonModule,
    HttpClientJsonpModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(routes),
    TranslateModule.forChild(),
    _translateModule
  ],
  providers: [
    
  ]
})

export class SheetModule {
  static routes = routes;
}
