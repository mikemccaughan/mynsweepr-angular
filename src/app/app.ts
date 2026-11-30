import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * The root component of the application, serving as the main entry point for the Angular app.
 * It sets up the application title and integrates the RouterOutlet for navigation between different views.
 * The component uses Angular's signal mechanism to manage reactive state for the application title.
 */
@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('mynsweepr-angular');
}
