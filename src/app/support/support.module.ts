import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { WidgetModule } from '../layout/widget/widget.module';
import { UtilsModule } from '../layout/utils/utils.module';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { FormsModule } from '@angular/forms';
import { ModalDirective, ModalModule } from 'ngx-bootstrap/modal';
import { NKDatetimeModule } from '../components/ng2-datetime/ng2-datetime';
import { FroalaEditorModule, FroalaViewModule } from 'angular-froala-wysiwyg';
import { SharedModule } from '../shared/shared.module';
import { Utilities } from '../services/utilities';
import { DropdownModule } from 'primeng/dropdown';
import { TableModule } from 'primeng/table';
import { AlertModule } from 'ngx-bootstrap/alert';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { TranslateModule } from '@ngx-translate/core';
import { TableFilteringModule } from '../components/table-filtering/table-filtering.module';
import { HelpLinkModule } from '../components/help-link/help-link.module';
import { ModalsModule } from '../core/services/modals/modals.module';
import { _translateModule } from '../shared/pipes/Translate/_translate.module';
import { SupportComponent } from './support.component';
import { SupportService } from './support.service';

export const routes: Routes = [
  {
    path: '',
    component: SupportComponent,
    pathMatch: 'full',
  }
];


@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        WidgetModule,
        UtilsModule,
        AlertModule.forRoot(),
        TooltipModule.forRoot(),
        ButtonsModule.forRoot(),
        BsDropdownModule.forRoot(),
        PaginationModule.forRoot(),
        ModalModule.forRoot(),
        NgxDatatableModule,
        FormsModule,
        NKDatetimeModule,
        FroalaEditorModule.forRoot(),
        FroalaViewModule.forRoot(),
        TableModule,
        SharedModule,
        DropdownModule,
        TranslateModule.forChild(),
        TableFilteringModule,
        HelpLinkModule,
        ModalsModule,
        _translateModule
    ],
    declarations: [
        SupportComponent
    ],
    providers: [
        Utilities,
        SupportService,
        ModalDirective
    ]
})
export class SupportModule {
  static routes = routes;
}
