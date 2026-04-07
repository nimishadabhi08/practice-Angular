import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShimmeringLoaderComponent } from './shimmering-loader.component';



@NgModule({
  declarations: [ShimmeringLoaderComponent],
  exports: [ShimmeringLoaderComponent],
  imports: [
    CommonModule
  ]
})
export class ShimmeringLoaderModule { }
