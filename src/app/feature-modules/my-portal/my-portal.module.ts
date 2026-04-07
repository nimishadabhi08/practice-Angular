import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ROUTES_MY_PORTAL } from './my-portal.routes';
import { MySettingsComponent } from './containers/my-settings/my-settings.component';
import { SharedModule } from '../../shared/shared.module';
import { MySettingsService } from './services/my-settings.service';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { MessageModule } from 'primeng/message';
import { InputSwitchModule } from 'primeng/inputswitch';
import { LogListModal } from './components/log-list-modal/log-list-modal.component';
import { MyPasswordListComponent } from './containers/my-password-list/my-password-list.component';
import { PaginatorModule } from 'primeng/paginator';
import { CheckboxModule } from 'primeng/checkbox';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { MyPasswordListService } from './services/my-password-list.service';
import { AddEditPasswordComponent } from './components/add-edit-password/add-edit-password.component';
import { ViewCredentialComponent } from './components/view-credential/view-credential.component';
import { ImportPasswordsComponent } from './components/import-passwords/import-passwords.component';
import { FileUploadModule } from 'primeng/fileupload';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { TableFilteringModule } from '../../components/table-filtering/table-filtering.module';
import { RadioButtonModule } from 'primeng/radiobutton';
import { HelpLinkModule } from '../../components/help-link/help-link.module';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { ModalsModule } from '../../core/services/modals/modals.module';
import { _translateModule } from '../../shared/pipes/Translate/_translate.module';

@NgModule({
  declarations: [
    MySettingsComponent,
    LogListModal,
    MyPasswordListComponent,
    AddEditPasswordComponent,
    ViewCredentialComponent,
    ImportPasswordsComponent
  ],
  imports: [
    CommonModule,
    ROUTES_MY_PORTAL,
    SharedModule,
    ReactiveFormsModule,
    FormsModule,
    DropdownModule,
    MessageModule,
    InputSwitchModule,
    ModalModule,
    PaginatorModule,
    CheckboxModule,
    MultiSelectModule,
    TableModule,
    BsDropdownModule.forRoot(),
    TooltipModule.forRoot(),
    FileUploadModule,
    TranslateModule.forChild(),
    TableFilteringModule,
    RadioButtonModule,
    HelpLinkModule,
    PopoverModule.forRoot(),
    ModalsModule,
    _translateModule
  ],
  providers: [
    MySettingsService,
    MyPasswordListService
  ]
})
export class MyPortalModule { }
