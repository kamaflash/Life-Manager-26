import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableCardComponent, TimelineConfig } from '../../../../../shared/table-card/table-card.component';

export interface Exam {
  id: number;
  title: string;
  provider: string;
  type: 'certification' | 'assessment' | 'technical' | 'language';
  category: string;
  date: Date;
  expirationDate?: Date | null;
  skills: string[];
  favorite: boolean;
  score?: number;
  maxScore?: number;
  percentage?: number;
  status: 'passed' | 'failed' | 'pending' | 'scheduled';
  duration?: number;
  credentialId?: string;
  url?: string;
  notes?: string;
}

@Component({
  selector: 'app-examenes-dev',
  standalone: true,
  imports: [CommonModule, TableCardComponent],
  templateUrl: './examenes-dev.component.html',
  styleUrl: './examenes-dev.component.scss'
})
export class ExamenesDevComponent implements OnInit {

  exams: Exam[] = [];

  // Configuración del timeline para exámenes
  timelineConfig: TimelineConfig = {
    fields: {
      issuer: { label: 'Proveedor', show: true },
      type: { label: 'Tipo', show: true },
      category: { label: 'Categoría', show: true },
      credentialId: { label: 'ID Examen', show: true },
      score: { label: 'Puntuación', show: true },
      hours: { label: 'Duración', show: false }
    },
    actions: {
      view: { label: 'Ver detalles', show: true },
      share: { label: 'Compartir', show: true },
      delete: { label: 'Eliminar', show: true }
    },
    labels: {
      searchPlaceholder: 'Buscar examen...',
      validityLabel: 'Estado',
      generalInfoLabel: 'Información del examen',
      skillsLabel: 'Temas evaluados',
      emptyMessage: 'No se encontraron exámenes',
      noSelectionTitle: 'Ningún examen seleccionado',
      noSelectionMessage: 'Selecciona un examen del historial para ver sus detalles'
    },
    visual: {
      showFavorite: true,
      showStatus: true,
      showValidity: true,
      showSkills: true,
      showTimelineLine: true
    }
  };

  // Tipos de filtro para exámenes
  filterTypes = [
    { id: 'all', label: 'Todos', icon: 'apps' },
    { id: 'certification', label: 'Certificación', icon: 'verified' },
    { id: 'assessment', label: 'Evaluación', icon: 'assignment' },
    { id: 'technical', label: 'Técnico', icon: 'build' },
    { id: 'language', label: 'Idioma', icon: 'language' }
  ];

  ngOnInit() {
    this.loadMockExams();
  }

  loadMockExams() {
    this.exams = [
      {
        id: 1,
        title: 'AWS Certified Solutions Architect',
        provider: 'Amazon Web Services',
        type: 'certification',
        category: 'Cloud Computing',
        date: new Date('2023-11-20'),
        expirationDate: new Date('2026-11-20'),
        skills: ['EC2', 'S3', 'VPC', 'IAM', 'RDS', 'Lambda'],
        favorite: true,
        score: 850,
        maxScore: 1000,
        percentage: 85,
        status: 'passed',
        duration: 130,
        credentialId: 'AWS-ASA-12345',
        url: 'https://aws.amazon.com/verification',
        notes: 'Primer intento, excelente resultado'
      },
      {
        id: 2,
        title: 'Professional Scrum Master I',
        provider: 'Scrum.org',
        type: 'certification',
        category: 'Agile',
        date: new Date('2024-01-15'),
        expirationDate: new Date('2025-01-15'),
        skills: ['Scrum Framework', 'Agile Principles', 'Team Facilitation', 'Product Backlog'],
        favorite: true,
        score: 92,
        maxScore: 100,
        percentage: 92,
        status: 'passed',
        duration: 60,
        credentialId: 'PSM-67890',
        url: 'https://scrum.org/certificates/67890'
      },
      {
        id: 3,
        title: 'Angular Advanced Assessment',
        provider: 'Google Developers',
        type: 'assessment',
        category: 'Web Development',
        date: new Date('2024-02-10'),
        expirationDate: null,
        skills: ['Components', 'Services', 'RxJS', 'Signals', 'State Management'],
        favorite: false,
        score: 88,
        maxScore: 100,
        percentage: 88,
        status: 'passed',
        duration: 45,
        credentialId: 'ANG-2024-001',
        url: 'https://developers.google.com/assessment'
      },
      {
        id: 4,
        title: 'TOEFL iBT',
        provider: 'ETS',
        type: 'language',
        category: 'English',
        date: new Date('2023-10-05'),
        expirationDate: new Date('2025-10-05'),
        skills: ['Reading', 'Listening', 'Speaking', 'Writing', 'Academic Vocabulary'],
        favorite: false,
        score: 105,
        maxScore: 120,
        percentage: 87.5,
        status: 'passed',
        duration: 180,
        credentialId: 'TOEFL-2023-001',
        url: 'https://ets.org/toefl/verify/001'
      },
      {
        id: 5,
        title: 'DevOps Fundamentals',
        provider: 'DevOps Institute',
        type: 'certification',
        category: 'DevOps',
        date: new Date('2023-12-01'),
        expirationDate: new Date('2025-12-01'),
        skills: ['CI/CD', 'Docker', 'Kubernetes', 'Monitoring', 'Infrastructure as Code'],
        favorite: false,
        score: 68,
        maxScore: 100,
        percentage: 68,
        status: 'failed',
        duration: 120,
        credentialId: 'DEVOPS-2023-001',
        notes: 'Necesito repasar Kubernetes y CI/CD'
      },
      {
        id: 6,
        title: 'Professional Cloud Architect',
        provider: 'Google Cloud',
        type: 'certification',
        category: 'Cloud Computing',
        date: new Date('2024-03-10'),
        expirationDate: null,
        skills: ['Cloud Architecture', 'Security', 'Networking', 'Data Solutions', 'Compliance'],
        favorite: true,
        status: 'scheduled',
        duration: 150,
        notes: 'Agendado para Marzo 10, 2024'
      },
      {
        id: 7,
        title: 'English Proficiency Test',
        provider: 'EF Standard Test',
        type: 'language',
        category: 'English',
        date: new Date('2023-09-20'),
        expirationDate: new Date('2025-09-20'),
        skills: ['Reading Comprehension', 'Listening', 'Grammar', 'Vocabulary'],
        favorite: false,
        score: 78,
        maxScore: 100,
        percentage: 78,
        status: 'passed',
        duration: 90,
        credentialId: 'EF-2023-001'
      },
      {
        id: 8,
        title: 'React Mastery Exam',
        provider: 'Meta',
        type: 'assessment',
        category: 'Web Development',
        date: new Date('2024-01-25'),
        expirationDate: null,
        skills: ['React Hooks', 'State Management', 'Component Lifecycle', 'Performance'],
        favorite: false,
        score: 72,
        maxScore: 100,
        percentage: 72,
        status: 'passed',
        duration: 60,
        credentialId: 'META-REACT-001'
      },
      {
        id: 9,
        title: 'Cisco CCNA',
        provider: 'Cisco',
        type: 'certification',
        category: 'Networking',
        date: new Date('2023-06-15'),
        expirationDate: new Date('2026-06-15'),
        skills: ['Routing', 'Switching', 'Network Security', 'TCP/IP', 'Wireless'],
        favorite: false,
        score: 820,
        maxScore: 1000,
        percentage: 82,
        status: 'passed',
        duration: 120,
        credentialId: 'CSCO-CCNA-001',
        url: 'https://cisco.com/certifications/verify'
      },
      {
        id: 10,
        title: 'Pending Technical Interview',
        provider: 'TechCorp',
        type: 'assessment',
        category: 'Technical',
        date: new Date('2024-03-20'),
        expirationDate: null,
        skills: ['Algorithms', 'Data Structures', 'System Design', 'Problem Solving'],
        favorite: true,
        status: 'pending',
        duration: 90,
        notes: 'Preparar ejercicios de LeetCode'
      }
    ];
  }

  // Manejadores de eventos
  onExamSelect(exam: Exam) {
    console.log('Examen seleccionado:', exam);
    // Aquí puedes agregar lógica adicional como navegación o carga de datos
  }

  onFavoriteToggle(exam: Exam) {
    console.log('Favorito toggled:', exam);
    // Aquí puedes persistir el estado en el backend
    const index = this.exams.findIndex(e => e.id === exam.id);
    if (index !== -1) {
      this.exams[index].favorite = exam.favorite;
    }
  }

  onViewExam(exam: Exam) {
    console.log('Ver examen:', exam);
    if (exam.url) {
      window.open(exam.url, '_blank');
    } else {
      alert(`Ver detalles del examen: ${exam.title}`);
    }
  }

  onShareExam(exam: Exam) {
    console.log('Compartir examen:', exam);
    // Implementar lógica de compartir
    alert(`Compartir examen: ${exam.title}`);
  }

  onDeleteExam(exam: Exam) {
    console.log('Eliminar examen:', exam);
    this.exams = this.exams.filter(e => e.id !== exam.id);
  }

  onCustomAction(event: { action: any; item: Exam }) {
    console.log('Acción personalizada:', event);
    // Para acciones personalizadas si se añaden
  }
}
