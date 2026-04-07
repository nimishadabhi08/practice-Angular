import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslationPipe } from './_translate.pipe';
@NgModule({
  declarations: [TranslationPipe],
  imports: [CommonModule],
  exports: [TranslationPipe]
})
export class _translateModule { }
