import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AssistantReply {
  status: 'SUCCESS' | 'NEEDS_INPUT' | 'UNAVAILABLE' | 'CONFIRMATION' | 'BILL_READY';
  message: string;
  confirmationToken?: string | null;
}

@Injectable({ providedIn: 'root' })
export class RestaurantAssistantService {
  private readonly http = inject(HttpClient);

  ask(message: string): Observable<AssistantReply> {
    return this.http.post<AssistantReply>('/api/assistant/message', { message });
  }
}
