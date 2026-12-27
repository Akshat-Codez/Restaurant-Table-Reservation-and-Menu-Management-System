import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavBarComponent } from './components/nav-bar/nav-bar.component';
import { RestaurantAssistantComponent } from './components/restaurant-assistant/restaurant-assistant.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavBarComponent, RouterOutlet, RestaurantAssistantComponent],
  template: `
    <app-nav-bar></app-nav-bar>
    <main class="container-fluid">
      <router-outlet></router-outlet>
    </main>
    <app-restaurant-assistant />
  `
})
export class AppComponent {}
