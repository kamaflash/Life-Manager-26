import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExamenesDevComponent } from './examenes-dev.component';

describe('ExamenesDevComponent', () => {
  let component: ExamenesDevComponent;
  let fixture: ComponentFixture<ExamenesDevComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExamenesDevComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExamenesDevComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
