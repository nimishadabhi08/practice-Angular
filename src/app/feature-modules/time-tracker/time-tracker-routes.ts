import { RouterModule, Routes } from '@angular/router';
import { TimeTrackerComponent } from './pages/time-tracker/time-tracker.component';
import { IssuesComponent } from './pages/time-tracker/children/issues/issues.component';

const routesList: Routes = [
    {
        path: '',
        component: TimeTrackerComponent,
        children: [
            {
                path: 'issues',
                component: IssuesComponent
            },
            {
                path: 'reports',
                component: IssuesComponent
            },
            {
                path: '',
                redirectTo: 'issues',
                pathMatch: 'full'
            }
        ]
    }
];

export const ROUTES = RouterModule.forChild(routesList);
