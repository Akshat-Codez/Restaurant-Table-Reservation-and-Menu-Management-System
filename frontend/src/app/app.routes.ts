import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { MenuCategoriesComponent } from './pages/menu-categories/menu-categories.component';
import { MenuItemsComponent } from './pages/menu-items/menu-items.component';
import { DiningTablesComponent } from './pages/dining-tables/dining-tables.component';
import { CustomersComponent } from './pages/customers/customers.component';
import { ReservationsComponent } from './pages/reservations/reservations.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'menu-categories', component: MenuCategoriesComponent },
  { path: 'menu-items', component: MenuItemsComponent },
  { path: 'dining-tables', component: DiningTablesComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'reservations', component: ReservationsComponent },
  { path: '**', component: NotFoundComponent }
];
