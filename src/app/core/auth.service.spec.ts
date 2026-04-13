import { TestBed } from '@angular/core/testing';
import { AuthService, User } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  describe('Initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should have user$ observable', () => {
      expect(service.user$).toBeTruthy();
    });

    it('should start with null currentUser', () => {
      expect(service.currentUser).toBeNull();
    });

    it('should start with isLoggedIn false', () => {
      expect(service.isLoggedIn).toBe(false);
    });
  });

  describe('Login', () => {
    it('should login user with username', async () => {
      const result = await service.login('testuser');
      expect(result.ok).toBe(true);
      expect(result.userId).toBeDefined();
    });

    it('should set currentUser after login', async () => {
      await service.login('testuser');
      expect(service.currentUser).toBeTruthy();
      expect(service.currentUser?.username).toBe('testuser');
    });

    it('should emit user$ observable after login', (done) => {
      service.user$.subscribe((user) => {
        if (user) {
          expect(user.username).toBe('testuser');
          done();
        }
      });
      service.login('testuser');
    });

    it('should set isLoggedIn to true after login', async () => {
      await service.login('testuser');
      expect(service.isLoggedIn).toBe(true);
    });
  });

  describe('Register', () => {
    it('should register new user', async () => {
      const payload = {
        username: 'newuser',
        email: 'new@example.com',
        password: 'password123',
      };
      const result = await service.register(payload);
      expect(result.ok).toBe(true);
      expect(result.userId).toBeDefined();
    });

    it('should set currentUser after register', async () => {
      const payload = {
        username: 'newuser',
        email: 'new@example.com',
        password: 'password123',
      };
      await service.register(payload);
      expect(service.currentUser).toBeTruthy();
      expect(service.currentUser?.username).toBe('newuser');
    });

    it('should set isLoggedIn to true after register', async () => {
      const payload = {
        username: 'newuser',
        email: 'new@example.com',
        password: 'password123',
      };
      await service.register(payload);
      expect(service.isLoggedIn).toBe(true);
    });

    it('should work with only username and password', async () => {
      const payload = { username: 'newuser', password: 'password123' };
      const result = await service.register(payload);
      expect(result.ok).toBe(true);
    });
  });

  describe('Logout', () => {
    it('should logout user', async () => {
      // First login
      await service.login('testuser');
      expect(service.isLoggedIn).toBe(true);

      // Then logout
      const result = await service.logout();
      expect(result.ok).toBe(true);
      expect(service.currentUser).toBeNull();
      expect(service.isLoggedIn).toBe(false);
    });

    it('should emit null in user$ on logout', (done) => {
      service.login('testuser').then(() => {
        service.logout().then(() => {
          service.user$.subscribe((user) => {
            expect(user).toBeNull();
            done();
          });
        });
      });
    });
  });

  describe('User State', () => {
    it('should have correct user id after login', async () => {
      await service.login('testuser');
      expect(service.currentUser?.id).toBe('user-demo');
    });

    it('should have unique user id after register', async () => {
      const payload = { username: 'newuser', password: 'password123' };
      await service.register(payload);
      expect(service.currentUser?.id).toBe('user-new');
    });

    it('should emit user changes through user$ observable', (done) => {
      let emittedCount = 0;
      service.user$.subscribe((user) => {
        emittedCount++;
        if (emittedCount === 2 && user) {
          expect(user.username).toBe('testuser');
          done();
        }
      });
      service.login('testuser');
    });
  });

  describe('Observable Subscriptions', () => {
    it('should allow multiple subscriptions to user$', () => {
      let subscription1Called = false;
      let subscription2Called = false;

      const sub1 = service.user$.subscribe(() => {
        subscription1Called = true;
      });

      const sub2 = service.user$.subscribe(() => {
        subscription2Called = true;
      });

      service.login('testuser');

      expect(subscription1Called).toBe(true);
      expect(subscription2Called).toBe(true);

      sub1.unsubscribe();
      sub2.unsubscribe();
    });
  });
});
