import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpinnerComponent } from './spinner.component';

describe('SpinnerComponent', () => {
  let component: SpinnerComponent;
  let fixture: ComponentFixture<SpinnerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpinnerComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(SpinnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have default size md', () => {
      expect(component.size).toBe('md');
    });

    it('should have default type circle', () => {
      expect(component.type).toBe('circle');
    });

    it('should have default color theme', () => {
      expect(component.color).toBe('theme');
    });

    it('should have empty text by default', () => {
      expect(component.text).toBe('');
    });

    it('should not be fullScreen by default', () => {
      expect(component.fullScreen).toBe(false);
    });

    it('should have overlay true by default', () => {
      expect(component.overlay).toBe(true);
    });
  });

  describe('Size Input', () => {
    it('should accept size xs', () => {
      component.size = 'xs';
      expect(component.size).toBe('xs');
    });

    it('should accept size sm', () => {
      component.size = 'sm';
      expect(component.size).toBe('sm');
    });

    it('should accept size lg', () => {
      component.size = 'lg';
      expect(component.size).toBe('lg');
    });

    it('should accept size xl', () => {
      component.size = 'xl';
      expect(component.size).toBe('xl');
    });

    it('should convert size to pixels xs', () => {
      component.size = 'xs';
      expect(component.sizeInPixels).toBe(20);
    });

    it('should convert size to pixels sm', () => {
      component.size = 'sm';
      expect(component.sizeInPixels).toBe(32);
    });

    it('should convert size to pixels md', () => {
      component.size = 'md';
      expect(component.sizeInPixels).toBe(48);
    });

    it('should convert size to pixels lg', () => {
      component.size = 'lg';
      expect(component.sizeInPixels).toBe(64);
    });

    it('should convert size to pixels xl', () => {
      component.size = 'xl';
      expect(component.sizeInPixels).toBe(80);
    });
  });

  describe('Type Input', () => {
    it('should accept type ring', () => {
      component.type = 'ring';
      expect(component.type).toBe('ring');
    });

    it('should accept type circle', () => {
      component.type = 'circle';
      expect(component.type).toBe('circle');
    });

    it('should accept type dots', () => {
      component.type = 'dots';
      expect(component.type).toBe('dots');
    });

    it('should accept type pulse', () => {
      component.type = 'pulse';
      expect(component.type).toBe('pulse');
    });

    it('should accept type bars', () => {
      component.type = 'bars';
      expect(component.type).toBe('bars');
    });
  });

  describe('Color Input', () => {
    it('should accept color theme', () => {
      component.color = 'theme';
      expect(component.color).toBe('theme');
    });

    it('should accept color accent', () => {
      component.color = 'accent';
      expect(component.color).toBe('accent');
    });

    it('should accept color white', () => {
      component.color = 'white';
      expect(component.color).toBe('white');
    });
  });

  describe('Text Input', () => {
    it('should accept text input', () => {
      component.text = 'Loading...';
      expect(component.text).toBe('Loading...');
    });

    it('should handle empty text', () => {
      component.text = '';
      expect(component.text).toBe('');
    });

    it('should handle long text', () => {
      const longText =
        'This is a very long loading message that should be displayed';
      component.text = longText;
      expect(component.text).toBe(longText);
    });
  });

  describe('Full Screen Mode', () => {
    it('should default to inline mode', () => {
      expect(component.fullScreen).toBe(false);
      expect(component.containerClass).toContain('spinner-inline');
    });

    it('should switch to full screen mode', () => {
      component.fullScreen = true;
      expect(component.containerClass).toContain('spinner-full-screen');
    });
  });

  describe('Overlay Mode', () => {
    it('should have overlay by default', () => {
      expect(component.overlay).toBe(true);
    });

    it('should support disabling overlay', () => {
      component.overlay = false;
      expect(component.overlay).toBe(false);
    });
  });

  describe('CSS Classes', () => {
    it('should generate correct spinner classes', () => {
      component.type = 'ring';
      component.size = 'lg';
      component.color = 'accent';
      expect(component.spinnerClasses).toContain('spinner--ring');
      expect(component.spinnerClasses).toContain('spinner--lg');
      expect(component.spinnerClasses).toContain('spinner--accent');
    });

    it('should include base spinner class', () => {
      expect(component.spinnerClasses).toContain('spinner ');
    });

    it('should update classes when inputs change', () => {
      component.type = 'pulse';
      expect(component.spinnerClasses).toContain('spinner--pulse');
      component.type = 'dots';
      expect(component.spinnerClasses).toContain('spinner--dots');
    });
  });

  describe('Template Rendering', () => {
    it('should render spinner element', () => {
      fixture.detectChanges();
      const spinner = fixture.nativeElement.querySelector('[class*="spinner"]');
      expect(spinner).toBeTruthy();
    });

    it('should render text when provided', () => {
      component.text = 'Cargando...';
      fixture.detectChanges();
      const textElement = fixture.nativeElement.textContent;
      expect(textElement).toContain('Cargando...');
    });
  });
});
