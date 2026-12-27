import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AssistantReply, RestaurantAssistantService } from '../../services/restaurant-assistant.service';

interface ChatMessage {
  speaker: 'staff' | 'assistant';
  text: string;
  status?: AssistantReply['status'];
  confirmationToken?: string | null;
  time?: string;
}

@Component({
  selector: 'app-restaurant-assistant',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './restaurant-assistant.component.html',
  styleUrl: './restaurant-assistant.component.css'
})
export class RestaurantAssistantComponent {
  private readonly assistant = inject(RestaurantAssistantService);
  open = false;
  pending = false;
  draft = '';
  connection: 'ready' | 'connected' | 'offline' = 'ready';
  messages: ChatMessage[] = [];
  readonly suggestions = [
    { title: 'Manage Tables', command: 'Show available tables', icon: 'tables' },
    { title: 'Manage Orders', command: 'Add dishes to an existing order', icon: 'orders' },
    { title: 'Reservations', command: "Show today's reservations", icon: 'calendar' },
    { title: 'Menu Management', command: 'Update dish prices', icon: 'menu' }
  ];
  private clarificationContext = '';

  useSuggestion(command: string): void {
    this.draft = command;
    document.getElementById('assistant-draft')?.focus();
  }

  private timestamp(): string {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  handleEnter(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.shiftKey || keyboardEvent.isComposing) return;
    event.preventDefault();
    if (!keyboardEvent.repeat) this.send();
  }

  send(): void {
    const message = this.draft.trim();
    if (!message || this.pending) return;
    this.messages.push({ speaker: 'staff', text: message, time: this.timestamp() });
    this.draft = '';
    this.pending = true;
    const request = this.clarificationContext
      ? `${this.clarificationContext}\nAdditional details: ${message}` : message;
    this.clarificationContext = '';
    this.assistant.ask(request.slice(0, 1000)).subscribe({
      next: reply => {
        this.connection = 'connected';
        this.messages.push({ speaker: 'assistant', text: reply.message, status: reply.status, confirmationToken: reply.confirmationToken, time: this.timestamp() });
        if (reply.status === 'NEEDS_INPUT') this.clarificationContext = request;
        this.pending = false;
      },
      error: () => {
        this.connection = 'offline';
        this.messages.push({ speaker: 'assistant', text: 'The assistant could not reach the server.', status: 'UNAVAILABLE' });
        this.pending = false;
      }
    });
  }

  confirm(message: ChatMessage): void {
    if (!message.confirmationToken || this.pending) return;
    const token = message.confirmationToken;
    message.confirmationToken = null;
    this.pending = true;
    this.assistant.ask('CONFIRM ' + token).subscribe({
      next: reply => {
        this.connection = 'connected';
        this.messages.push({ speaker: 'assistant', text: reply.message, status: reply.status, time: this.timestamp() });
        this.pending = false;
      },
      error: () => {
        this.connection = 'offline';
        this.messages.push({ speaker: 'assistant', text: 'Confirmation failed. Check the record before trying again.', status: 'UNAVAILABLE' });
        this.pending = false;
      }
    });
  }

  printBill(message: ChatMessage): void {
    const page = window.open('', '_blank', 'width=600,height=700');
    if (!page) {
      this.messages.push({ speaker: 'assistant', text: 'Allow pop-ups to print the bill.', status: 'UNAVAILABLE' });
      return;
    }
    page.document.title = 'Restaurant bill';
    const receipt = page.document.createElement('pre');
    receipt.style.whiteSpace = 'pre-wrap';
    receipt.style.font = '16px monospace';
    receipt.textContent = message.text;
    page.document.body.appendChild(receipt);
    page.focus();
    page.print();
  }

  togglePanel(): void {
    if (this.open) this.close();
    else this.open = true;
  }

  close(): void {
    this.open = false;
  }
}
