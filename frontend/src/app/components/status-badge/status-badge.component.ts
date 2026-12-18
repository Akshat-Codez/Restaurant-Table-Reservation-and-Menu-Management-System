import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (status()) {
      <span class="badge" [ngClass]="badgeClass()">{{ displayStatus() }}</span>
    }
  `
})
export class StatusBadgeComponent {
  status = input.required<string>();
  type = input<'reservation' | 'table' | 'item'>('reservation');

  badgeClass(): string {
    const s = this.status().toLowerCase();
    const t = this.type();

    if (t === 'reservation') {
      switch (s) {
        case 'booked': return 'status-booked';
        case 'seated': return 'status-seated';
        case 'checked_in': return 'status-seated';
        case 'completed': return 'status-completed';
        case 'cancelled': return 'status-cancelled';
        default: return 'bg-secondary';
      }
    } else if (t === 'table') {
      switch (s) {
        case 'available': return 'status-available';
        case 'occupied': return 'status-occupied';
        case 'reserved': return 'status-reserved';
        case 'maintenance': return 'status-maintenance';
        default: return 'bg-secondary';
      }
    } else if (t === 'item') {
      switch (s) {
        case 'available': return 'status-available';
        case 'unavailable': return 'status-cancelled';
        default: return 'bg-secondary';
      }
    }
    return 'bg-secondary';
  }

  displayStatus(): string {
    const s = this.status().toLowerCase();
    if (s === 'checked_in') return 'Seated';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
}