import { CommonModule } from '@angular/common';
import { HttpClientJsonpModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { DrawingComponent } from './drawing.component';
import { TranslateModule } from '@ngx-translate/core';
import { _translateModule } from '../shared/pipes/Translate/_translate.module';

export const routes: Routes = [
  { path: '', component: DrawingComponent, pathMatch: 'full' }
];

@NgModule({
  declarations: [
    DrawingComponent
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

export class DrawingModule {
  static routes = routes;
}
