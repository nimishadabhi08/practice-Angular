"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROUTES = void 0;
var error_component_1 = require("./error/error.component");
var auth_guard_1 = require("./guards/auth.guard");
exports.ROUTES = [
    {
        path: '', redirectTo: 'app', pathMatch: 'full'
    },
    {
        path: 'app', loadChildren: function () { return Promise.resolve().then(function () { return require('./layout/layout.module'); }).then(function (m) { return m.LayoutModule; }); }, canActivate: [auth_guard_1.AuthGuard]
    },
    {
        path: 'sheet/:id', loadChildren: function () { return Promise.resolve().then(function () { return require('./sheet/sheet.module'); }).then(function (m) { return m.SheetModule; }); }, data: { title: 'Sheet' }, canActivate: [auth_guard_1.AuthGuard]
    },
    {
        path: 'draw_drawing/:id', loadChildren: function () { return Promise.resolve().then(function () { return require('./drawing/drawing.module'); }).then(function (m) { return m.DrawingModule; }); }, data: { title: 'Draw Drawing' }, canActivate: [auth_guard_1.AuthGuard]
    },
    {
        path: 'login', loadChildren: function () { return Promise.resolve().then(function () { return require('./login/login.module'); }).then(function (m) { return m.LoginModule; }); }, data: { title: 'Login' }
    },
    {
        path: 'setuppassword', loadChildren: function () { return Promise.resolve().then(function () { return require('./setuppassword/setuppassword.module'); }).then(function (m) { return m.SetupPasswordModule; }); }, data: { title: 'Setup Password' }
    },
    {
        path: 'passwordreset', loadChildren: function () { return Promise.resolve().then(function () { return require('./passwordreset/passwordreset.module'); }).then(function (m) { return m.PasswordResetModule; }); }, data: { title: 'Reset Password' }
    },
    {
        path: 'uploadlink', loadChildren: function () { return Promise.resolve().then(function () { return require('../app/public-link/upload-link/upload-link.module'); }).then(function (m) { return m.UploadLinkModule; }); }
    },
    {
        path: 'error', loadChildren: function () { return Promise.resolve().then(function () { return require('./error/error.module'); }).then(function (m) { return m.ErrorModule; }); }, canActivate: [auth_guard_1.AuthGuard]
    },
    {
        path: 'credentials', loadChildren: function () { return Promise.resolve().then(function () { return require('../app/public-link/credential-link/credential-link.module'); }).then(function (m) { return m.CredentialLinkModule; }); }, canActivate: [auth_guard_1.AuthGuard]
    },
    //{
    //  path: 'public/login', loadChildren: () => import('./public/login/login.module').then(m => m.LoginModule)
    //},
    {
        path: 'public', loadChildren: function () { return Promise.resolve().then(function () { return require('./public-layout/layout.module'); }).then(function (m) { return m.LayoutModule; }); }
    },
    {
        path: 'permalink', loadChildren: function () { return Promise.resolve().then(function () { return require('./public-layout/layout.module'); }).then(function (m) { return m.LayoutModule; }); }
    },
    {
        path: '**', component: error_component_1.ErrorComponent
    }
];
//# sourceMappingURL=app.routes.js.map