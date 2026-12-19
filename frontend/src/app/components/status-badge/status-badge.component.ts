import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (status() !== null && status() !== undefined && status() !== '') {
      <span class="badge" [ngClass]="badgeClass()">{{ displayStatus() }}</span>
    }
  `
})
export class StatusBadgeComponent {
  status = input.required<string | boolean>();
  type = input<'reservation' | 'table' | 'item'>('reservation');

  private normalized(): string {
    const val = this.status();
    if (typeof val === 'boolean') {
      return val ? 'active' : 'inactive';
    }
    return String(val).toLowerCase();
  }

  badgeClass(): string {
    const s = this.normalized();
    const t = this.type();

    if (s === 'active') return 'status-available';
    if (s === 'inactive') return 'status-cancelled';

    if (t === 'reservation') {
      switch (s) {
        case 'booked': return 'status-booked';
        case 'seated':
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
    const s = this.normalized();
    if (s === 'checked_in') return 'Checked In';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
}
