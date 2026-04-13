import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, TranslatePipe],
  template: `
    <app-header></app-header>
    <div class="home-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <div class="hero-badge">
            <span class="badge-text">{{ 'home.welcome' | translate }}</span>
            <span class="badge-sub">{{ 'home.subtitle' | translate }}</span>
          </div>

          <h1 class="hero-title">
            <span class="gradient-text">{{
              'home.heroTitle' | translate
            }}</span>
            <span class="hero-highlight">{{
              'home.heroDescription' | translate
            }}</span>
          </h1>

          <p class="hero-description">
            {{ 'home.heroDescription' | translate }}
          </p>

          <div class="hero-cta">
            <button class="btn-primary btn-hero" routerLink="/character/create">
              <span class="material-icons">person_add</span>
              <span>Crear Personaje</span>
            </button>

            <button class="btn-secondary btn-hero" routerLink="/courses">
              <span class="material-icons">school</span>
              <span>Explorar Cursos</span>
            </button>
          </div>

          <div class="hero-stats">
            <div class="stat-item">
              <span class="stat-number">5K+</span>
              <span class="stat-label">{{
                'home.activePlayers' | translate
              }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">120+</span>
              <span class="stat-label">{{ 'home.courses' | translate }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">98%</span>
              <span class="stat-label">{{
                'home.satisfaction' | translate
              }}</span>
            </div>
          </div>
        </div>

        <div class="hero-illustration">
          <!-- Ilustración SVG de juego educativo -->
          <img
            src="https://res.cloudinary.com/dxjcjee8f/image/upload/v1770733348/ebcea9bpuik7dhi2viql.png"
          />
        </div>
      </section>

      <!-- Features Section -->
      <section class="features-section">
        <div class="section-header">
          <h2 class="section-title">
            <span class="material-icons">auto_awesome</span>
            {{ 'home.startJourney' | translate }}
          </h2>
          <p class="section-subtitle">
            {{ 'home.journeyDescription' | translate }}
          </p>
        </div>

        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">
              <span class="material-icons">psychology</span>
            </div>
            <h3 class="feature-title">
              {{ 'home.developSkills' | translate }}
            </h3>
            <p class="feature-description">
              {{ 'home.skillsDescription' | translate }}
            </p>
            <div class="feature-badges">
              <span class="badge">{{ 'home.programming' | translate }}</span>
              <span class="badge">{{ 'home.design' | translate }}</span>
              <span class="badge">{{ 'home.business' | translate }}</span>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon">
              <span class="material-icons">trending_up</span>
            </div>
            <h3 class="feature-title">{{ 'home.progression' | translate }}</h3>
            <p class="feature-description">
              {{ 'home.progressionDescription' | translate }}
            </p>
            <div class="progress-display">
              <div class="progress-label">
                <span>Tu nivel actual</span>
                <span>25</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: 75%"></div>
              </div>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon">
              <span class="material-icons">work</span>
            </div>
            <h3 class="feature-title">
              {{ 'home.opportunities' | translate }}
            </h3>
            <p class="feature-description">
              {{ 'home.opportunitiesDescription' | translate }}
            </p>
            <div class="job-tags">
              <span class="job-tag">{{ 'home.technology' | translate }}</span>
              <span class="job-tag">{{ 'home.science' | translate }}</span>
              <span class="job-tag">{{ 'home.arts' | translate }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- How It Works Section -->
      <section class="how-it-works">
        <div class="section-header">
          <h2 class="section-title">
            <span class="material-icons">play_circle</span>
            {{ 'home.howItWorks' | translate }}
          </h2>
          <p class="section-subtitle">
            {{ 'home.howItWorksDescription' | translate }}
          </p>
        </div>

        <div class="steps-container">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h3 class="step-title">{{ 'home.step1' | translate }}</h3>
              <p class="step-description">
                {{ 'home.step1Description' | translate }}
              </p>
            </div>
          </div>

          <div class="step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h3 class="step-title">{{ 'home.step2' | translate }}</h3>
              <p class="step-description">
                {{ 'home.step2Description' | translate }}
              </p>
            </div>
          </div>

          <div class="step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h3 class="step-title">{{ 'home.step3' | translate }}</h3>
              <p class="step-description">
                {{ 'home.step3Description' | translate }}
              </p>
            </div>
          </div>

          <div class="step">
            <div class="step-number">4</div>
            <div class="step-content">
              <h3 class="step-title">{{ 'home.step4' | translate }}</h3>
              <p class="step-description">
                {{ 'home.step4Description' | translate }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA Section -->
      <section class="cta-section">
        <div class="cta-card">
          <div class="cta-content">
            <h2 class="cta-title">{{ 'home.startAdventure' | translate }}</h2>
            <p class="cta-description">
              {{ 'home.startAdventureDescription' | translate }}
            </p>

            <div class="cta-buttons">
              <button class="btn-primary btn-large" routerLink="/register">
                <span class="material-icons">rocket_launch</span>
                <span>Comenzar Gratis</span>
              </button>

              <button class="btn-ghost btn-large" routerLink="/login">
                <span class="material-icons">login</span>
                <span>Iniciar Sesión</span>
              </button>
            </div>

            <div class="cta-benefits">
              <div class="benefit">
                <span class="material-icons">check</span>
                <span>{{ 'home.noCreditCard' | translate }}</span>
              </div>
              <div class="benefit">
                <span class="material-icons">check</span>
                <span>{{ 'home.immediateAccess' | translate }}</span>
              </div>
              <div class="benefit">
                <span class="material-icons">check</span>
                <span>{{ 'home.personalizedSupport' | translate }}</span>
              </div>
            </div>
          </div>

          <div class="cta-illustration">
            <!-- Ilustración SVG adicional -->
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 400 300"
              class="cta-svg"
            >
              <!-- Libros apilados -->
              <rect
                x="50"
                y="100"
                width="80"
                height="100"
                rx="5"
                fill="#8b5cf6"
                opacity="0.8"
              />
              <rect
                x="70"
                y="90"
                width="80"
                height="100"
                rx="5"
                fill="#3b82f6"
                opacity="0.8"
              />
              <rect
                x="90"
                y="80"
                width="80"
                height="100"
                rx="5"
                fill="#10b981"
                opacity="0.8"
              />

              <!-- Trofeo en la cima -->
              <path
                d="M170 60 L150 90 L160 120 L180 120 L190 90 Z"
                fill="#FFD700"
              />
              <circle cx="175" cy="130" r="20" fill="#FFD700" />
              <circle cx="175" cy="130" r="12" fill="#FFF" />
              <text
                x="175"
                y="135"
                text-anchor="middle"
                font-family="Arial"
                font-weight="bold"
                font-size="10"
                fill="#000"
              >
                #1
              </text>

              <!-- Rayos de logro -->
              <path d="M175 40 L185 30" stroke="#f59e0b" stroke-width="3" />
              <path d="M175 40 L165 30" stroke="#f59e0b" stroke-width="3" />
              <path d="M175 40 L185 50" stroke="#f59e0b" stroke-width="3" />
              <path d="M175 40 L165 50" stroke="#f59e0b" stroke-width="3" />

              <!-- Etiquetas de logro -->
              <rect
                x="220"
                y="120"
                width="150"
                height="40"
                rx="5"
                fill="var(--header-grad)"
                opacity="0.9"
              />
              <text
                x="295"
                y="140"
                text-anchor="middle"
                font-family="Arial"
                font-weight="bold"
                font-size="14"
                fill="var(--dropdown-text)"
              >
                Logro Desbloqueado
              </text>
              <text
                x="295"
                y="160"
                text-anchor="middle"
                font-family="Arial"
                font-size="12"
                fill="var(--dropdown-text)"
              >
                Maestro del Conocimiento
              </text>
            </svg>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="home-footer">
        <div class="footer-content">
          <div class="footer-brand">
            <div class="brand-logo">{{ 'home.footer.brand' | translate }}</div>
            <p class="brand-tagline">{{ 'home.footer.tagline' | translate }}</p>
          </div>

          <div class="footer-links">
            <div class="link-group">
              <h4 class="link-title">{{ 'home.footer.game' | translate }}</h4>
              <a routerLink="/courses" class="footer-link">{{
                'home.footer.courses' | translate
              }}</a>
              <a routerLink="/jobs" class="footer-link">{{
                'home.footer.jobs' | translate
              }}</a>
              <a routerLink="/leaderboard" class="footer-link">{{
                'home.footer.leaderboard' | translate
              }}</a>
            </div>

            <div class="link-group">
              <h4 class="link-title">
                {{ 'home.footer.community' | translate }}
              </h4>
              <a routerLink="/forum" class="footer-link">{{
                'home.footer.forum' | translate
              }}</a>
              <a routerLink="/groups" class="footer-link">{{
                'home.footer.groups' | translate
              }}</a>
              <a routerLink="/events" class="footer-link">{{
                'home.footer.events' | translate
              }}</a>
            </div>

            <div class="link-group">
              <h4 class="link-title">
                {{ 'home.footer.support' | translate }}
              </h4>
              <a routerLink="/help" class="footer-link">{{
                'home.footer.help' | translate
              }}</a>
              <a routerLink="/faq" class="footer-link">{{
                'home.footer.faq' | translate
              }}</a>
              <a routerLink="/contact" class="footer-link">{{
                'home.footer.contact' | translate
              }}</a>
            </div>
          </div>

          <div class="footer-social">
            <h4 class="social-title">Síguenos</h4>
            <div class="social-icons">
              <button class="social-btn">
                <span class="material-icons">discord</span>
              </button>
              <button class="social-btn">
                <span class="material-icons">twitter</span>
              </button>
              <button class="social-btn">
                <span class="material-icons">youtube</span>
              </button>
              <button class="social-btn">
                <span class="material-icons">facebook</span>
              </button>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <div class="footer-copyright">
            {{ 'home.footer.copyright' | translate }}
          </div>
          <div class="footer-legal">
            <a routerLink="/privacy" class="legal-link">{{
              'home.footer.privacy' | translate
            }}</a>
            <span class="separator">•</span>
            <a routerLink="/terms" class="legal-link">{{
              'home.footer.terms' | translate
            }}</a>
            <span class="separator">•</span>
            <a routerLink="/cookies" class="legal-link">{{
              'home.footer.cookies' | translate
            }}</a>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .home-container {
        min-height: 100vh;
        background: var(--bg);
        color: var(--text);
        overflow-x: hidden;
      }

      /* Hero Section */
      .hero-section {
        padding: 4rem 2rem;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4rem;
        align-items: center;
        max-width: 1400px;
        margin: 0 auto;
      }

      .hero-content {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .hero-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        background: var(--header-grad);
        padding: 0.5rem 1rem;
        border-radius: 20px;
        width: fit-content;
      }

      .badge-text {
        font-weight: 700;
        font-size: 0.9rem;
        color: var(--dropdown-text);
      }

      .badge-sub {
        font-size: 0.8rem;
        opacity: 0.9;
        color: var(--dropdown-text);
      }

      .hero-title {
        font-size: 3rem;
        font-weight: 800;
        line-height: 1.1;
        margin: 0;
      }

      .gradient-text {
        background: var(--header-grad);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        display: block;
        margin-bottom: 0.5rem;
      }

      .hero-highlight {
        display: block;
        color: var(--text);
        font-size: 2.5rem;
      }

      .hero-description {
        font-size: 1.1rem;
        line-height: 1.6;
        color: var(--muted);
        max-width: 500px;
      }

      .hero-cta {
        display: flex;
        gap: 1rem;
        align-items: center;
        flex-wrap: wrap;
        margin-top: 1rem;
      }

      .btn-hero {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.875rem 1.75rem;
        font-size: 1rem;
        font-weight: 600;
        border-radius: 10px;
        border: none;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .btn-primary {
        background: var(--header-grad);
        color: var(--dropdown-text);
        border: 1px solid var(--btn-primary-border);
      }

      .btn-primary:hover {
        opacity: 0.9;
        transform: translateY(-1px);
      }

      .btn-secondary {
        background: color-mix(in srgb, var(--text) 8%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }

      .btn-secondary:hover {
        background: color-mix(in srgb, var(--text) 15%, transparent);
      }

      .hero-stats {
        display: flex;
        gap: 2rem;
        margin-top: 1rem;
      }

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
      }

      .stat-number {
        font-size: 1.75rem;
        font-weight: 800;
        background: var(--header-grad);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        line-height: 1;
      }

      .stat-label {
        font-size: 0.85rem;
        color: var(--muted);
        margin-top: 0.25rem;
      }

      // .hero-illustration {
      //   display: flex;
      //   justify-content: center;
      //   align-items: center;
      // }

      .game-illustration {
        width: 100%;
        max-width: 600px;
        height: auto;
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 20px 40px color-mix(in srgb, var(--text) 10%, transparent);
        border: 1px solid var(--btn-primary-border);
      }

      /* Features Section */
      .features-section {
        padding: 5rem 2rem;
        background: color-mix(in srgb, var(--bg) 95%, var(--text) 5%);
        max-width: 1400px;
        margin: 0 auto;
        border-radius: 24px;
      }

      .section-header {
        text-align: center;
        margin-bottom: 3rem;
      }

      .section-title {
        font-size: 2.2rem;
        font-weight: 700;
        margin-bottom: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
      }

      .section-subtitle {
        font-size: 1.1rem;
        color: var(--muted);
        max-width: 600px;
        margin: 0 auto;
      }

      .features-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 2rem;
        max-width: 1200px;
        margin: 0 auto;
      }

      .feature-card {
        background: var(--bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 16px;
        padding: 2rem;
        transition: all 0.2s ease;
      }

      .feature-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 24px color-mix(in srgb, var(--text) 8%, transparent);
      }

      .feature-icon {
        width: 60px;
        height: 60px;
        border-radius: 14px;
        background: var(--header-grad);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--dropdown-text);
        font-size: 1.8rem;
        margin-bottom: 1.5rem;
      }

      .feature-title {
        font-size: 1.4rem;
        font-weight: 700;
        margin-bottom: 1rem;
        color: var(--text);
      }

      .feature-description {
        color: var(--muted);
        line-height: 1.6;
        margin-bottom: 1.5rem;
        font-size: 0.95rem;
      }

      .feature-badges {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .badge {
        padding: 0.35rem 0.75rem;
        background: color-mix(in srgb, var(--header-grad) 15%, transparent);
        color: var(--text);
        border-radius: 20px;
        font-size: 0.85rem;
        font-weight: 500;
        border: 1px solid var(--btn-primary-border);
      }

      .progress-display {
        background: color-mix(in srgb, var(--bg) 90%, var(--text) 10%);
        padding: 1rem;
        border-radius: 12px;
        border: 1px solid var(--btn-primary-border);
      }

      .progress-label {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;
        font-size: 0.9rem;
      }

      .progress-bar {
        height: 8px;
        background: color-mix(in srgb, var(--text) 15%, transparent);
        border-radius: 4px;
        overflow: hidden;
      }

      .progress-fill {
        height: 100%;
        background: var(--header-grad);
        border-radius: 4px;
      }
      .hero-illustration {
        position: relative;
        overflow: hidden;
      }

      .hero-illustration img {
        width: 100%;
        height: auto;

        /* Gradiente lineal en los bordes horizontales y verticales */
        -webkit-mask-image:
          linear-gradient(
            to right,
            transparent 0%,
            black 10%,
            black 90%,
            transparent 100%
          ),
          linear-gradient(
            to bottom,
            transparent 0%,
            black 10%,
            black 90%,
            transparent 100%
          );
        -webkit-mask-composite: source-in;
        mask-image:
          linear-gradient(
            to right,
            transparent 0%,
            black 10%,
            black 90%,
            transparent 100%
          ),
          linear-gradient(
            to bottom,
            transparent 0%,
            black 10%,
            black 90%,
            transparent 100%
          );
        mask-composite: intersect;
      }
      .job-tags {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .job-tag {
        padding: 0.35rem 0.75rem;
        background: var(--bg);
        color: var(--text);
        border-radius: 20px;
        font-size: 0.85rem;
        font-weight: 500;
        border: 1px solid var(--btn-primary-border);
      }

      /* How It Works Section */
      .how-it-works {
        padding: 5rem 2rem;
        max-width: 1200px;
        margin: 0 auto;
      }

      .steps-container {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 2rem;
        max-width: 1200px;
        margin: 3rem auto 0;
      }

      .step {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 1rem;
      }

      .step-number {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: var(--header-grad);
        color: var(--dropdown-text);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        font-weight: 700;
        margin-bottom: 0.5rem;
      }

      .step-content {
        flex: 1;
      }

      .step-title {
        font-size: 1.2rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
        color: var(--text);
      }

      .step-description {
        color: var(--muted);
        font-size: 0.9rem;
        line-height: 1.5;
      }

      /* CTA Section */
      .cta-section {
        padding: 5rem 2rem;
        max-width: 1200px;
        margin: 0 auto;
      }

      .cta-card {
        background: var(--header-grad);
        border-radius: 24px;
        padding: 4rem;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4rem;
        align-items: center;
        border: 1px solid var(--btn-primary-border);
      }

      .cta-content {
        color: var(--dropdown-text);
      }

      .cta-title {
        font-size: 2.5rem;
        font-weight: 800;
        margin-bottom: 1rem;
        line-height: 1.2;
      }

      .cta-description {
        font-size: 1.1rem;
        margin-bottom: 2rem;
        opacity: 0.95;
        line-height: 1.6;
      }

      .cta-buttons {
        display: flex;
        gap: 1rem;
        margin-bottom: 2rem;
      }

      .btn-large {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 1rem 2rem;
        font-size: 1.1rem;
        font-weight: 600;
        border-radius: 12px;
        border: none;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .btn-ghost {
        background: rgba(255, 255, 255, 0.2);
        color: var(--dropdown-text);
        border: 2px solid rgba(255, 255, 255, 0.3);
      }

      .btn-ghost:hover {
        background: rgba(255, 255, 255, 0.3);
      }

      .cta-benefits {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .benefit {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.95rem;
      }

      .benefit .material-icons {
        color: #10b981;
      }

      .cta-illustration {
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .cta-svg {
        width: 100%;
        max-width: 400px;
        height: auto;
      }

      /* Footer */
      .home-footer {
        padding: 4rem 2rem 2rem;
        border-top: 1px solid var(--btn-primary-border);
        margin-top: 4rem;
        background: color-mix(in srgb, var(--bg) 97%, var(--text) 3%);
      }

      .footer-content {
        max-width: 1200px;
        margin: 0 auto 3rem;
        display: grid;
        grid-template-columns: 2fr 3fr 1fr;
        gap: 4rem;
      }

      .footer-brand {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .brand-logo {
        font-size: 1.8rem;
        font-weight: 800;
        background: var(--header-grad);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .brand-tagline {
        color: var(--muted);
        font-size: 0.95rem;
        line-height: 1.5;
      }

      .footer-links {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 2rem;
      }

      .link-group {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .link-title {
        font-size: 1rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 0.5rem;
      }

      .footer-link {
        color: var(--muted);
        text-decoration: none;
        font-size: 0.9rem;
        transition: color 0.2s ease;
      }

      .footer-link:hover {
        color: var(--text);
      }

      .footer-social {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .social-title {
        font-size: 1rem;
        font-weight: 700;
        color: var(--text);
      }

      .social-icons {
        display: flex;
        gap: 0.75rem;
      }

      .social-btn {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--text) 8%, transparent);
        border: 1px solid var(--btn-primary-border);
        color: var(--text);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .social-btn:hover {
        background: var(--header-grad);
        color: var(--dropdown-text);
        transform: translateY(-2px);
      }

      .footer-bottom {
        max-width: 1200px;
        margin: 0 auto;
        padding-top: 2rem;
        border-top: 1px solid var(--btn-primary-border);
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
      }

      .footer-copyright {
        color: var(--muted);
        font-size: 0.9rem;
      }

      .footer-legal {
        display: flex;
        gap: 1rem;
        align-items: center;
      }

      .legal-link {
        color: var(--muted);
        text-decoration: none;
        font-size: 0.85rem;
        transition: color 0.2s ease;
      }

      .legal-link:hover {
        color: var(--text);
      }

      .separator {
        color: var(--muted);
        opacity: 0.5;
      }

      /* Material Icons */
      .material-icons {
        font-size: inherit;
        vertical-align: middle;
        line-height: 1;
      }

      /* Responsive */
      @media (max-width: 1024px) {
        .hero-section {
          grid-template-columns: 1fr;
          gap: 3rem;
          text-align: center;
        }

        .hero-stats {
          justify-content: center;
        }

        .features-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .steps-container {
          grid-template-columns: repeat(2, 1fr);
        }

        .cta-card {
          grid-template-columns: 1fr;
          gap: 3rem;
          text-align: center;
        }

        .footer-content {
          grid-template-columns: 1fr;
          gap: 3rem;
        }

        .footer-links {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      @media (max-width: 768px) {
        .hero-section,
        .features-section,
        .how-it-works,
        .cta-section,
        .home-footer {
          padding-left: 1.5rem;
          padding-right: 1.5rem;
        }

        .hero-title {
          font-size: 2.2rem;
        }

        .hero-highlight {
          font-size: 1.8rem;
        }

        .hero-cta {
          flex-direction: column;
          align-items: stretch;
        }

        .btn-hero {
          width: 100%;
          justify-content: center;
        }

        .features-grid {
          grid-template-columns: 1fr;
        }

        .steps-container {
          grid-template-columns: 1fr;
        }

        .cta-card {
          padding: 2rem;
        }

        .cta-buttons {
          flex-direction: column;
        }

        .btn-large {
          width: 100%;
          justify-content: center;
        }

        .footer-links {
          grid-template-columns: 1fr;
        }

        .footer-bottom {
          flex-direction: column;
          text-align: center;
        }
      }

      @media (max-width: 480px) {
        .hero-section {
          padding: 3rem 1rem;
        }

        .hero-title {
          font-size: 1.8rem;
        }

        .hero-highlight {
          font-size: 1.5rem;
        }

        .section-title {
          font-size: 1.8rem;
        }

        .cta-title {
          font-size: 2rem;
        }

        .cta-card {
          padding: 1.5rem;
        }
      }
    `,
  ],
})
export class HomeComponent implements OnInit {
  ngOnInit(): void {
    // Inicialización si es necesaria
  }
}
