import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss']
})
export class ContactComponent {

  form = new FormGroup({
    nom:     new FormControl('', [Validators.required]),
    email:   new FormControl('', [Validators.required, Validators.email]),
    sujet:   new FormControl('', [Validators.required]),
    message: new FormControl('', [Validators.required, Validators.minLength(10)])
  });

  isSending = false;

  sujets = [
    'Problème de commande',
    'Retour / Remboursement',
    'Produit non conforme',
    'Livraison',
    'Question sur un produit',
    'Problème de paiement',
    'Autre'
  ];

  constructor(private snackBar: MatSnackBar) {}

  onSubmit(): void {
    if (this.form.invalid) return;

    this.isSending = true;
    // Simulation d'envoi
    setTimeout(() => {
      this.isSending = false;
      this.form.reset();
      this.snackBar.open(
        '✅ Message envoyé ! Nous vous répondrons sous 24h.',
        'Fermer',
        { duration: 5000, panelClass: ['success-snackbar'] }
      );
    }, 1200);
  }
}
