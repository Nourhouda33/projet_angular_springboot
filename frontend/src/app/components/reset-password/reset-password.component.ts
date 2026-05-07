import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

// Validateur : les deux mots de passe doivent correspondre
function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pwd = group.get('nouveauMotDePasse')?.value;
  const confirm = group.get('confirmerMotDePasse')?.value;
  return pwd && confirm && pwd !== confirm ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {
  form: FormGroup = new FormGroup({
    token: new FormControl('', [Validators.required]),
    nouveauMotDePasse: new FormControl('', [Validators.required, Validators.minLength(8)]),
    confirmerMotDePasse: new FormControl('', [Validators.required])
  }, { validators: passwordMatchValidator });

  isLoading = false;
  errorMessage = '';
  successMessage = '';
  hidePassword = true;
  hideConfirm = true;

  constructor(
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Pré-remplir le token depuis l'URL (?token=...)
    const tokenFromUrl = this.route.snapshot.queryParamMap.get('token');
    if (tokenFromUrl) {
      this.form.get('token')?.setValue(tokenFromUrl);
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      if (this.form.hasError('passwordMismatch')) {
        this.errorMessage = 'Les mots de passe ne correspondent pas.';
      } else {
        this.errorMessage = 'Veuillez remplir tous les champs correctement.';
      }
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { token, nouveauMotDePasse } = this.form.value;

    this.auth.resetPassword(token, nouveauMotDePasse).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMessage = res.message;
        // Rediriger vers /login après 2 secondes
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message ?? 'Token invalide ou expiré. Veuillez recommencer.';
      }
    });
  }
}
