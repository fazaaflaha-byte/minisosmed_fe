import { NgIf } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet, RouterLink } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { Loading } from "../pages/shared/loading/loading";

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: true,
  styleUrl: './app.css',
  imports: [RouterOutlet, NgIf, RouterLink, Loading],
})
export class App implements OnInit, OnDestroy {

  protected title = 'upi-meet';
  showNavigation: boolean = false;
  private routerSubscription: Subscription | undefined;

  private routesToHideNav = ['/login', '/register'];

  constructor(private router: Router) {}

  ngOnInit() {
    this.routerSubscription = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.showNavigation = !this.routesToHideNav.includes(event.urlAfterRedirects);
    });
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

    isDesktop = window.innerWidth >= 768;

}