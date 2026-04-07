import { CommonModule } from '@angular/common';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { WidgetModule } from '../layout/widget/widget.module';
import { UtilsModule } from '../layout/utils/utils.module';
import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal';
import { SharedModule } from '../shared/shared.module';
import { NKDatetimeModule } from '../components/ng2-datetime/ng2-datetime';
import { ROUTES } from './public.routes';
import { DropdownModule } from 'primeng/dropdown';
import { PaginatorModule } from 'primeng/paginator';
import { MultiSelectModule } from 'primeng/multiselect';
import { FileUploadModule } from 'primeng/fileupload';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { Utilities } from '../services/utilities';
import { AgmCoreModule, GoogleMapsAPIWrapper } from '@agm/core';
import { CheckboxModule } from 'primeng/checkbox';
import { NgCircleProgressModule } from 'ng-circle-progress';
import { LightboxModule } from 'ngx-lightbox';
import { CurrentCompanyService } from '../services/current-company.service';
import { DashboardModule } from '../dashboard/dashboard.module';
import { CookieService } from 'ngx-cookie-service';
import { InputSwitchModule } from 'primeng/inputswitch';
import { MessageModule } from 'primeng/message';
import { PasswordsService } from './../view-points/passwords/passwords.service';
import { PrinterModule } from '../feature-modules/printer/printer.module';
import { AlertModule } from 'ngx-bootstrap/alert';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { TranslateModule } from '@ngx-translate/core';
import { TableFilteringModule } from '../components/table-filtering/table-filtering.module';
import { SelectModule } from '../components/ng-select/ng-select.module';
import { HelpLinkModule } from '../components/help-link/help-link.module';
import { DocumentComponent } from './documents/documents.component';
import { PublicService } from './public.service';
import { LoginComponent } from './login/login.component';
import { KBListComponent } from './kbList/kbList.component';
import { FormsComponent } from './forms/forms.component';
import { DetailsDocumentComponent } from './documents/details-document/details-document.component';
import { DetailsKbListComponent } from './kbList/details-kbList/details-kbList.component';
import { UploadLinkComponent } from './upload/uploadlink.component';
import { DropzoneModule } from 'ngx-dropzone-wrapper';
import { DROPZONE_CONFIG } from 'ngx-dropzone-wrapper';
import { DropzoneConfigInterface } from 'ngx-dropzone-wrapper';
import { CredentialComponent } from './credential/credential.component';
import { AddForm } from './forms/add-form-instance/add-form.component';
import { AddEditFormModal } from './forms/add-edit-form-instance/add-edit-forms.component';
import { UsescapeHTMLModule } from '../shared/pipes/usescapeHTML/usescapeHTML.module';
import { RouterModule } from '@angular/router';
import { _translateModule } from '../shared/pipes/Translate/_translate.module';

const DEFAULT_DROPZONE_CONFIG: DropzoneConfigInterface = {
  // Change this to your upload POST address:
  url: 'https://httpbin.org/post',
  maxFilesize: 50
};

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ModalModule.forRoot(),
        AlertModule.forRoot(),
        TooltipModule.forRoot(),
        ButtonsModule.forRoot(),
        BsDropdownModule.forRoot(),
        PaginationModule.forRoot(),
        PopoverModule.forRoot(),
        WidgetModule,
        UtilsModule,
        SelectModule,
        SharedModule,
        NgxDatatableModule,
        AccordionModule.forRoot(),
        TableModule,
        PaginatorModule,
        MultiSelectModule,
        DropdownModule,
        DialogModule,
        AgmCoreModule,
        FileUploadModule,
        CheckboxModule,
        LightboxModule,
        NKDatetimeModule,
        DashboardModule,
        NgCircleProgressModule.forRoot({
            // set defaults here
            'radius': 43,
            'space': -5,
            'outerStrokeGradient': false,
            'outerStrokeWidth': 5,
            'outerStrokeColor': '#4882c2',
            'innerStrokeColor': '#e7e8ea',
            'innerStrokeWidth': 5,
            'animateTitle': false,
            'animationDuration': 300,
            'showSubtitle': false,
            'showUnits': false,
            'showBackground': false,
            'startFromZero': false
        }),
        InputSwitchModule,
        MessageModule,
        PrinterModule,
        TranslateModule.forChild(),
        TableFilteringModule,
        HelpLinkModule,
        DropzoneModule,
        _translateModule,
    UsescapeHTMLModule,
    RouterModule.forChild(ROUTES),
    ],
    declarations: [
        DocumentComponent,
        LoginComponent,
        KBListComponent,
        FormsComponent,
        DetailsDocumentComponent,
        DetailsKbListComponent,
        UploadLinkComponent,
        CredentialComponent,
        AddForm,
      AddEditFormModal
    ],
    providers: [
        {
            provide: DROPZONE_CONFIG,
            useValue: DEFAULT_DROPZONE_CONFIG
        },
        BsModalRef,
        CurrentCompanyService,
        Utilities,
        GoogleMapsAPIWrapper,
        CookieService,
        PasswordsService,
        PublicService
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})

export class PublicModule {
}
