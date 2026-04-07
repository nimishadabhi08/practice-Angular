import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PhonePipe } from './pipes/phone.pipe';
import { TabNamePipe } from './pipes/tabname.pipe';
import { ExtensionPipe } from './pipes/extension.pipe';
import { SplitPipe } from './pipes/split.pipe';
import { TranslateService } from '@ngx-translate/core';


@NgModule({
  declarations: [
    PhonePipe,
    TabNamePipe,
    ExtensionPipe,
    SplitPipe,
  ],
  imports: [
    CommonModule
  ],
  exports: [
    PhonePipe,
    TabNamePipe,
    ExtensionPipe,
    SplitPipe,
  ],
  providers: [TranslateService],
})
export class PipesModule {
}
