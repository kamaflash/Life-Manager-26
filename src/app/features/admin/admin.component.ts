import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <main class="max-w-4xl mx-auto p-8">
      <h1 class="text-2xl font-bold mb-4">Management Dashboard</h1>
      <p class="mb-6 text-sm text-slate-400">
        Simple management page for demo purposes.
      </p>

      <section class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="p-4 rounded bg-white/3">
          Users
          <ul class="mt-3 list-disc list-inside text-sm">
            <li>Manage users (stub)</li>
            <li>Permissions (stub)</li>
          </ul>
        </div>

        <div class="p-4 rounded bg-white/3">
          Settings
          <ul class="mt-3 list-disc list-inside text-sm">
            <li>App settings (stub)</li>
            <li>Feature flags (stub)</li>
          </ul>
        </div>
      </section>

      <div class="mt-6">
        <a routerLink="/" class="inline-block header-btn">Back to Home</a>
      </div>
    </main>
  `,
})
export class AdminComponent {}
