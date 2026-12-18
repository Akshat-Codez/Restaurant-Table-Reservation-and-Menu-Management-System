import { Component } from '@angular/core';
import { NavBarComponent } from './components/nav-bar/nav-bar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavBarComponent],
  template: `
    <app-nav-bar></app-nav-bar>
    <main class="container-fluid">
      <router-outlet></router-outlet>
    </main>
  `
})
export class AppComponent {}