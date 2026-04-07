import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SizeDetectorService } from './size-detector.service';
import { SizeDetectorComponent } from './size-detector.component';



@NgModule({
  imports: [CommonModule],
    exports: [SizeDetectorComponent],
    declarations: [SizeDetectorComponent],
    providers: [SizeDetectorService],
})
export class SizeDetectorModule {
  static forRoot(): ModuleWithProviders<SizeDetectorModule> {
    return {
      ngModule: SizeDetectorModule,
      providers: [SizeDetectorService]
    };
  }

  static forChild(): ModuleWithProviders<SizeDetectorModule> {
    return {
      ngModule: SizeDetectorModule,
    }
  }
}
