import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoadingBarRouterModule } from '@ngx-loading-bar/router';
import { ROUTES } from './layout.routes';

import { LayoutComponent } from './layout.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { NavbarComponent } from './navbar/navbar.component';
import { SearchPipe } from './pipes/search.pipe';
import { NotificationsLoadDirective } from './notifications/notifications-load.directive';
import { NotificationsComponent } from './notifications/notifications.component';
import { KickoutError } from './kickouterror/kickouterror.component';

import { NavbarService } from './navbar/navbar.service';
import { LayoutService } from './layout.service';
import { SharedModule } from '../shared/shared.module';
import { WidgetSettingComponent } from './widget-setting/widget-setting.component';
import { SidebarModule } from 'primeng/sidebar';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { PaginatorModule } from 'primeng/paginator';
import { MultiSelectModule } from 'primeng/multiselect';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { PERFECT_SCROLLBAR_CONFIG } from 'ngx-perfect-scrollbar';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { SidebarDirective } from './sidebar/sidebar.directive';
import { PortalImportModalComponent } from './portal-import-modal/portal-import-modal.component';
import { PortalImportComponent } from './portal-import-modal/steps/portal-import/portal-import.component';
import { SelectImportActionComponent } from './portal-import-modal/steps/select-import-action/select-import-action.component';
import { AccountComponent } from './portal-import-modal/steps/portal-import/import-types/account/account.component';
import { AgreementComponent } from './portal-import-modal/steps/portal-import/import-types/agreement/agreement.component';
import { ConfigurationComponent } from './portal-import-modal/steps/portal-import/import-types/configuration/configuration.component';
import { CabinetComponent } from './portal-import-modal/steps/portal-import/import-types/cabinet/cabinet.component';
import { ContactComponent } from './portal-import-modal/steps/portal-import/import-types/contact/contact.component';
import { CompanyComponent } from './portal-import-modal/steps/portal-import/import-types/company/company.component';
import { DeviceComponent } from './portal-import-modal/steps/portal-import/import-types/device/device.component';
import { DocumentComponent } from './portal-import-modal/steps/portal-import/import-types/document/document.component';
import { FacilityComponent } from './portal-import-modal/steps/portal-import/import-types/facility/facility.component';
import { FormInstanceComponent } from './portal-import-modal/steps/portal-import/import-types/form-instance/form-instance.component';
import { IpNetworkComponent } from './portal-import-modal/steps/portal-import/import-types/ip-network/ip-network.component';
import { KbComponent } from './portal-import-modal/steps/portal-import/import-types/kb/kb.component';
import { SiteComponent } from './portal-import-modal/steps/portal-import/import-types/site/site.component';
import { SuccessBlockComponent } from './portal-import-modal/components/success-block/success-block.component';
import { RelationshipsComponent } from './portal-import-modal/steps/portal-import/import-types/relationships/relationships.component';
import { CookieService } from 'ngx-cookie-service';
import { AgmCoreModule, GoogleMapsAPIWrapper } from '@agm/core';
import { Utilities } from '../services/utilities';
import { MapsComponent } from './sidebar/maps/maps.component';
import { CredentialsComponent } from './portal-import-modal/steps/portal-import/import-types/credentials/credentials.component';
import { ADCredentialsComponent } from './portal-import-modal/steps/portal-import/import-types/ad-credentials/ad-credentials.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { ModalModule } from 'ngx-bootstrap/modal';
import { AlertModule } from 'ngx-bootstrap/alert';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { TranslateModule } from '@ngx-translate/core';
import { SelectModule } from '../components/ng-select/ng-select.module';
import { TableFilteringModule } from '../components/table-filtering/table-filtering.module';
import { HelpLinkModule } from '../components/help-link/help-link.module';
import { ModalsModule } from '../core/services/modals/modals.module';
import { SizeDetectorModule } from '../components/size-detector/size-detector.module';
import { ZoomComponent } from './zoom/zoom.component'

import { MessageModule } from 'primeng/message';
import { InputSwitchModule } from 'primeng/inputswitch';
import { AutoTaskService } from '../portal/admin-settings/site-settings/integrations/autotask/service/autotask.service';
import { ConnectWiseService } from '../portal/admin-settings/site-settings/integrations/connectwise/service/connectwise.service';
import { SynopsisComponent } from '../view-points/synopsis/synopsis.component';
import { _translateModule } from '../shared/pipes/Translate/_translate.module';
import { LogsFeedComponent } from './logs-feed/logs-feed.component';
import { GuidedTourModule, GuidedTourService } from 'ngx-guided-tour';
import { PortalRotateComponent } from './portal-import-modal/steps/portal-import/import-types/portal-rotate/portal-rotate.component';

const DEFAULT_PERFECT_SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
  wheelPropagation: false
};
@NgModule({
    imports: [
        CommonModule,
        TooltipModule.forRoot(),
        BsDropdownModule.forRoot(),
        ROUTES,
        FormsModule,
        LoadingBarRouterModule,
        ModalModule,
        AlertModule.forRoot(),
        ButtonsModule.forRoot(),
        PaginationModule.forRoot(),
        SharedModule,
        SidebarModule,
        NgxDatatableModule,
        TableModule,
        PaginatorModule,
        MultiSelectModule,
        DropdownModule,
        DialogModule,
        PerfectScrollbarModule,
        SelectModule,
        AgmCoreModule,
        TranslateModule.forChild(),
        TableFilteringModule,
        HelpLinkModule,
        ModalsModule,
        SizeDetectorModule.forRoot(),
        MessageModule,
        InputSwitchModule,
        _translateModule,
        GuidedTourModule
    ],
    declarations: [
        LayoutComponent,
        SidebarComponent,
        NavbarComponent,
        SearchPipe,
        NotificationsComponent,
        NotificationsLoadDirective,
        WidgetSettingComponent,
        SidebarDirective,
        KickoutError,
        PortalImportModalComponent,
        SelectImportActionComponent,
        PortalImportComponent,
        AccountComponent,
        AgreementComponent,
        ConfigurationComponent,
        CabinetComponent,
        ContactComponent,
        CompanyComponent,
        DeviceComponent,
        DocumentComponent,
        FacilityComponent,
        FormInstanceComponent,
        IpNetworkComponent,
        KbComponent,
        SiteComponent,
        SuccessBlockComponent,
        RelationshipsComponent,
        MapsComponent,
        CredentialsComponent,
        ADCredentialsComponent,
        ZoomComponent,
        SynopsisComponent,
        LogsFeedComponent,
        PortalRotateComponent
    ],
    providers: [
        NavbarService,
        LayoutService,
        CookieService,
        Utilities,
        AutoTaskService,
        ConnectWiseService,
        GoogleMapsAPIWrapper,
        {
            provide: PERFECT_SCROLLBAR_CONFIG,
            useValue: DEFAULT_PERFECT_SCROLLBAR_CONFIG
        },
        GuidedTourService
    ]
})
export class LayoutModule {
}
