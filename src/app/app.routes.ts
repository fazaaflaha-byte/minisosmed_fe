import { RouterModule, Routes } from '@angular/router';

import { NgModule } from '@angular/core';
import { Home } from '../pages/home/home';
import { Login } from '../pages/login/login';
import { Register } from '../pages/register/register';
import { PublicComment } from '../pages/public-comment/public-comment';
import { BrowserModule } from '@angular/platform-browser';
import { App } from './app';
import { Profil } from '../pages/profil/profil';
import { Donate } from '../pages/donate/donate';
import { EditProfile } from '../pages/edit-profile/edit-profile';
import { authGuard } from '../service/authGuard.service';
import { JoinStars } from '../pages/join-stars/join-stars';
import { Loading } from '../pages/shared/loading/loading';

export const routes: Routes = [
    {path: '', redirectTo: 'login', pathMatch: 'full'},
    {path: 'login', component: Login},
    {path: 'register', component: Register},
    {path: 'home', component: Home, canActivate: [authGuard]},
    {path: 'edit-profile', component: EditProfile, canActivate: [authGuard]},
    {path: 'public-comment', component: PublicComment, canActivate: [authGuard]},
    {path: 'profile', component: Profil, canActivate: [authGuard]},
    {path: 'donate', component: Donate, canActivate: [authGuard]},
    {path: 'join-stars', component: JoinStars, canActivate: [authGuard]},
    {path: 'show-loading', component: Loading, canActivate: [authGuard]},


];