import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionsProgressComponent } from './actions-progress.component';

describe('ActionsProgressComponent', () => {
  let component: ActionsProgressComponent;
  let fixture: ComponentFixture<ActionsProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActionsProgressComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActionsProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
