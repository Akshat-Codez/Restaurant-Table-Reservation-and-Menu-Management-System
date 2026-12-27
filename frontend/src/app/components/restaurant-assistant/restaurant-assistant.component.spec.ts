import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { RestaurantAssistantComponent } from './restaurant-assistant.component';
import { RestaurantAssistantService } from '../../services/restaurant-assistant.service';

describe('RestaurantAssistantComponent', () => {
  const ask = jasmine.createSpy('ask');

  beforeEach(async () => {
    ask.calls.reset();
    await TestBed.configureTestingModule({
      imports: [RestaurantAssistantComponent],
      providers: [
        { provide: RestaurantAssistantService, useValue: { ask } }
      ]
    }).compileComponents();
  });

  it('shows the server answer for a typed question', () => {
    ask.and.returnValue(of({ status: 'SUCCESS', message: 'T1' }));
    const component = TestBed.createComponent(RestaurantAssistantComponent).componentInstance;
    component.draft = 'Show available tables';
    component.send();
    expect(ask).toHaveBeenCalledWith('Show available tables');
    expect(component.messages[1]?.text).toBe('T1');
    expect(component.draft).toBe('');
  });

  it('reports a request failure', () => {
    ask.and.returnValue(throwError(() => new Error('offline')));
    const component = TestBed.createComponent(RestaurantAssistantComponent).componentInstance;
    component.draft = 'Show menu';
    component.send();
    expect(component.messages[1]?.status).toBe('UNAVAILABLE');
    expect(component.pending).toBeFalse();
  });

  it('opens, fills a suggestion for review, and closes without submitting', () => {
    const fixture = TestBed.createComponent(RestaurantAssistantComponent);
    const component = fixture.componentInstance;
    component.togglePanel();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.suggestion').length).toBe(4);
    component.useSuggestion('Show available tables');
    expect(component.draft).toBe('Show available tables');
    expect(ask).not.toHaveBeenCalled();
    component.close();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.panel')).toBeNull();
  });
});
