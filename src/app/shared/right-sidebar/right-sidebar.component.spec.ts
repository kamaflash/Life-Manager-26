import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RightSidebarComponent } from './right-sidebar.component';
import { of, Subject } from 'rxjs';
import { BaseService } from '../../models/services/base/base-service.service';
import { UserService } from '../../models/services/users/users.service';

// ---------------- MOCKS ----------------

class MockBaseService {
  putItem() {
    return of({ actualityAt: new Date() });
  }
}

class MockUserService {
  user = {
    id: 1,
    persons: { accounts: [{ balance: 1000 }], stats: { energy: 80 } },
  };
  system = { actualityAt: new Date() };

  pa = 5;

  userChange = new Subject<any>();
  paChange = new Subject<number>();
}

// ---------------- TEST ----------------

describe('RightSidebarComponent', () => {
  let component: RightSidebarComponent;
  let fixture: ComponentFixture<RightSidebarComponent>;
  let userService: MockUserService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RightSidebarComponent], // ✅ standalone
      providers: [
        { provide: BaseService, useClass: MockBaseService },
        { provide: UserService, useClass: MockUserService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RightSidebarComponent);
    component = fixture.componentInstance;
    userService = TestBed.inject(UserService) as any;

    fixture.detectChanges();
  });

  // ------------------------------------------------------------
  // CREACIÓN
  // ------------------------------------------------------------
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ------------------------------------------------------------
  // ngOnInit + observables
  // ------------------------------------------------------------
  it('should update character on userChange', () => {
    const mockCharacter: any = {
      accounts: [{ balance: 2000 }],
      stats: { energy: 90 },
    };

    userService.userChange.next({ persons: mockCharacter });

    expect(component.character).toEqual(mockCharacter);
  });

  it('should update pa on paChange', () => {
    userService.paChange.next(10);
    expect(component.pa).toBe(10);
  });

  // ------------------------------------------------------------
  // MÉTODOS
  // ------------------------------------------------------------
  it('should format percentage correctly', () => {
    expect(component.formatPercentage(50)).toBe('50%');
  });

  it('should return correct color class', () => {
    expect(component.getColorClass('blue')).toContain('text-blue');
    expect(component.getColorClass('unknown')).toContain('text-gray');
  });

  it('should return correct event type class', () => {
    expect(component.getEventTypeClass('empleo')).toContain('blue');
    expect(component.getEventTypeClass('unknown')).toContain('gray');
  });

  it('should return correct event icon', () => {
    expect(component.getEventIcon('empleo')).toBe('work');
    expect(component.getEventIcon('unknown')).toBe('event');
  });

  // ------------------------------------------------------------
  // QUESTS
  // ------------------------------------------------------------
  it('should complete quest correctly', () => {
    component.completeQuest('q1');
    const quest = component.activeQuests.find((q) => q.id === 'q1');

    expect(quest?.status).toBe('completed');
    expect(quest?.progress).toBe(100);
  });

  it('should NOT complete quest if not active', () => {
    component.activeQuests[0].status = 'completed';

    component.completeQuest('q1');

    expect(component.activeQuests[0].progress).not.toBe(100); // no cambia
  });

  // ------------------------------------------------------------
  // ADVANCE (API)
  // ------------------------------------------------------------
  it('should call advance and update loading', () => {
    spyOn(component as any, 'advance').and.callThrough();

    component.advance();

    expect(component.isLoading).toBeTrue();
  });
});
