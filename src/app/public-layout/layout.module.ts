import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoadingBarRouterModule } from '@ngx-loading-bar/router';
import { ROUTES } from './layout.routes';

import { LayoutComponent } from './layout.component';
import { SidebarComponent } from './sidebar/sidebar.component';


import { LayoutService } from './layout.service';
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
import { CookieService } from 'ngx-cookie-service';
import { AgmCoreModule, GoogleMapsAPIWrapper } from '@agm/core';
import { Utilities } from '../services/utilities';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { ModalModule } from 'ngx-bootstrap/modal';
import { AlertModule } from 'ngx-bootstrap/alert';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { TranslateModule } from '@ngx-translate/core';
import { SelectModule } from '../components/ng-select/ng-select.module';
import { TableFilteringModule } from '../components/table-filtering/table-filtering.module';
import { LoaderModule } from '../components/loader/loader.module';
import { HelpLinkModule } from '../components/help-link/help-link.module';
import { KickoutError } from './kickouterror/kickouterror.component';
import { SharedModule } from '../shared/shared.module';
import { SidebarDirective } from './sidebar/sidebar.directive';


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
        LoaderModule,
        HelpLinkModule
    ],
    declarations: [
        LayoutComponent,
        SidebarComponent,
        KickoutError,
        SidebarDirective
    ],
    providers: [
        LayoutService,
        CookieService,
        Utilities,
        GoogleMapsAPIWrapper,
        {
            provide: PERFECT_SCROLLBAR_CONFIG,
            useValue: DEFAULT_PERFECT_SCROLLBAR_CONFIG
        }
    ]
})


export class LayoutModule {
}
