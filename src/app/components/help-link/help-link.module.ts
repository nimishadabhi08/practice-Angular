import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HelpLinkComponent } from './help-link.component';
import { HelpLinkService } from './help-link.service';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { _translateModule } from '../../shared/pipes/Translate/_translate.module';

@NgModule({
  declarations: [
    HelpLinkComponent,
  ],
  exports: [
    HelpLinkComponent,
  ],
  imports: [
    CommonModule,
    TooltipModule,
    _translateModule
  ],
  providers: [
    HelpLinkService,
  ],
})
export class HelpLinkModule {
  static forRoot(): ModuleWithProviders<HelpLinkModule> {
    return {
        ngModule: HelpLinkModule,
        providers: [HelpLinkService]
    };
  }
}
