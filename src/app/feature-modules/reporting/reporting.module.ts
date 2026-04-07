import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ROUTES_REPORTING } from './reporting.routes';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdvancedSearchComponent } from './containers/advanced-search/advanced-search.component';
import { ReportService } from './services/report.service';
import { SharedModule } from '../../shared/shared.module';
import { TableModule } from 'primeng/table';
import { MessageModule } from 'primeng/message';
import { MultiSelectModule } from 'primeng/multiselect';
import { PaginatorModule } from 'primeng/paginator';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { AddReportComponent } from './containers/add-report/add-report.component';
import { InputSwitchModule } from 'primeng/inputswitch';
import { EditReportComponent } from './containers/edit-report/edit-report.component';
import { InteractionsComponent } from './components/interactions/interactions.component';
import { TranslateModule } from '@ngx-translate/core';
import { TableFilteringModule } from '../../components/table-filtering/table-filtering.module';
import { HelpLinkModule } from '../../components/help-link/help-link.module';
import { ModalsModule } from '../../core/services/modals/modals.module';
import { GenerateReportComponent } from './containers/generate-report/generate-report.component';
import { PwComponent } from './components/pw/pw.component';
import { _translateModule } from '../../shared/pipes/Translate/_translate.module';

@NgModule({
  declarations: [
    AdvancedSearchComponent,
    AddReportComponent,
    EditReportComponent,
    InteractionsComponent,
    GenerateReportComponent,
    PwComponent
  ],
  imports: [
    CommonModule,
    ROUTES_REPORTING,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    TableFilteringModule,
    TableModule,
    MessageModule,
    MultiSelectModule,
    PaginatorModule,
    BsDropdownModule.forRoot(),
    TooltipModule.forRoot(),
    InputSwitchModule,
    ModalModule.forRoot(),
    TranslateModule.forChild(),
    HelpLinkModule,
    ModalsModule,
    _translateModule
  ],
  providers: [
    ReportService
  ]
})
export class ReportingModule { }
