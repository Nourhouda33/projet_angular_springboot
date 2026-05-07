import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent {
  form: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  isLoading = false;
  errorMessage = '';
  successMessage = '';
  // En simulation, le token est retourné directement dans la réponse
  resetToken = '';

  constructor(private auth: AuthService) {}

  onSubmit(): void {
    if (this.form.invalid) {
      this.errorMessage = 'Veuillez saisir une adresse email valide.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.resetToken = '';

    this.auth.forgotPassword(this.form.value.email).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMessage = res.message;
        // Simulation : afficher le token pour permettre le test
        this.resetToken = res.resetToken;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message ?? 'Une erreur est survenue. Veuillez réessayer.';
      }
    });
  }
}
