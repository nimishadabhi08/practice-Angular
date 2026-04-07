import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalsService } from './modals.service';

@NgModule({
  imports: [CommonModule],
  exports: [],
  declarations: [],
  providers: [ModalsService],
})
export class ModalsModule {
  static forRoot(): ModuleWithProviders<ModalsModule> {
    return {
      ngModule: ModalsModule,
      providers: [ModalsService]
    };
  }

  static forChild(): ModuleWithProviders<ModalsModule> {
    return {
      ngModule: ModalsModule,
    }
  }
}
