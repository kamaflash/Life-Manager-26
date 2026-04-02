import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Scholarship } from '../../../../core/interfaces';
import { ScholarshipsService } from '../../../../models/services/scholarships.service';
import { UserService } from '../../../../models/services/users/users.service';
import { Subject, takeUntil } from 'rxjs';

interface DisplayScholarship extends Scholarship {
  title: string;
  country?: string;
  minXpRequired?: number;
  startDate?: string;
  endDate?: string;
}

@Component({
  selector: 'app-scholarships',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './scholarships.component.html',
  styleUrls: ['./scholarships.component.scss']
})
export class ScholarshipsComponent implements OnInit, OnDestroy {
  @Input() characterId = 0;
  @Input() characterXp = 0;
  character: any;
  scholarships: DisplayScholarship[] = [];
  loading = true;
  expandedIndex: number | null = null;

  notificationMessage: string | null = null;
  notificationType: 'success' | 'error' = 'success';
  private notificationTimeout: ReturnType<typeof setTimeout> | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private scholarshipsService: ScholarshipsService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadScholarships();
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: any) => {
        this.character = user ?? null;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
      this.notificationTimeout = null;
    }
  }

  loadScholarships(): void {
    this.loading = true;
    this.scholarshipsService.getScholarshipsForCharacter(this.characterId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.scholarships = data.map((scholarship) => ({
            ...scholarship,
            title: (scholarship as any).title ?? scholarship.name,
            startDate: (scholarship as any).startDate ?? scholarship.deadline,
            endDate: (scholarship as any).endDate ?? scholarship.deadline,
            minXpRequired: (scholarship as any).minXpRequired ?? 0,
          }));
          this.loading = false;
        },
        error: (err) => {
          console.error('Error al cargar becas', err);
          this.loading = false;
        }
      });
  }

  toggleExpand(index: number): void {
    this.expandedIndex = this.expandedIndex === index ? null : index;
  }

  trackByScholarship(_: number, scholarship: DisplayScholarship): number {
    return scholarship.id;
  }

  applyForScholarship(scholarship: DisplayScholarship, event: MouseEvent): void {
    event.stopPropagation();
    if (scholarship.eligibility !== 'ELIGIBLE') return;

    this.scholarshipsService.applyForScholarship(scholarship.id, this.characterId).subscribe({
      next: (response: any) => {
        this.showNotification('Solicitud enviada con éxito', 'success');
        const index = this.scholarships.findIndex(s => s.id === scholarship.id);
        if (index !== -1) {
          this.scholarships[index].eligibility = 'ALREADY_APPLIED';
        }
      },
      error: (err: any) => {
        this.showNotification('Error al enviar la solicitud', 'error');
      }
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);
  }

  private showNotification(message: string, type: 'success' | 'error'): void {
    this.notificationMessage = message;
    this.notificationType = type;
    if (this.notificationTimeout) clearTimeout(this.notificationTimeout);
    this.notificationTimeout = setTimeout(() => {
      this.notificationMessage = null;
    }, 3000);
  }
}
