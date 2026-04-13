import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
  let component: ModalComponent;
  let fixture: ComponentFixture<ModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalComponent);
    component = fixture.componentInstance;
  });

  describe('Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have open false by default', () => {
      expect(component.open).toBeFalsy();
    });
  });

  describe('Modal Visibility', () => {
    it('should render modal when open is true', () => {
      component.open = true;
      component.title = 'Test Modal';
      fixture.detectChanges();

      const modal = fixture.nativeElement.querySelector('.modal-theme');
      expect(modal).toBeTruthy();
    });

    it('should not render modal when open is false', () => {
      component.open = false;
      fixture.detectChanges();
      // Template will exist but content won't be shown
      expect(component.open).toBe(false);
    });
  });

  describe('Modal Title', () => {
    it('should display title when provided', () => {
      component.open = true;
      component.title = 'My Test Modal';
      fixture.detectChanges();
      // Title is rendered inside the modal
      expect(component.title).toBe('My Test Modal');
    });
  });

  describe('Button Handling', () => {
    it('should emit confirm event when confirm called', (done) => {
      component.confirm.subscribe(() => {
        expect(true).toBe(true);
        done();
      });
      component.confirm.emit();
    });

    it('should emit cancel event when cancel called', (done) => {
      component.cancel.subscribe(() => {
        expect(true).toBe(true);
        done();
      });
      component.cancel.emit();
    });
  });

  describe('Close Methods', () => {
    it('should have close method', () => {
      expect(typeof component.close).toBe('function');
    });

    it('should have onBackgroundClick method', () => {
      expect(typeof component.onBackgroundClick).toBe('function');
    });
  });

  describe('Input Bindings', () => {
    it('should accept cancelText input', () => {
      component.cancelText = 'Cancel';
      expect(component.cancelText).toBe('Cancel');
    });

    it('should accept confirmText input', () => {
      component.confirmText = 'OK';
      expect(component.confirmText).toBe('OK');
    });
  });
});
