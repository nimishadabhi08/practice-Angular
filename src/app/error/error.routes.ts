
// noinspection TypeScriptValidateTypes

import { RouterModule, Routes } from "@angular/router";
import { ErrorComponent } from "./error.component";

const routes: Routes = [
  {
    path: '', component: ErrorComponent
  },
 
];

export const ROUTES = RouterModule.forChild(routes);

