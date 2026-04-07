import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ModalModule } from 'ngx-bootstrap/modal';
import { _translateModule } from '../../shared/pipes/Translate/_translate.module';
import { ErrorStatusComponent } from './error-status.component';

@NgModule({
  imports: [CommonModule, ModalModule, TranslateModule.forChild(), _translateModule],
    exports: [ErrorStatusComponent],
    declarations: [ErrorStatusComponent],
})
export class ErrorStatusModule { }
