import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { usescapeHTMLPipe } from './usescapeHTML.pipe';
@NgModule({
  declarations: [usescapeHTMLPipe],
  imports: [CommonModule],
  exports: [usescapeHTMLPipe]
})
export class UsescapeHTMLModule { }
