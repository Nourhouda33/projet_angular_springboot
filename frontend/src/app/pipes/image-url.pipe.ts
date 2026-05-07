import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';

/**
 * Corrige les URLs d'images du backend :
 * - URL via.placeholder.com → remplacée par picsum.photos (plus fiable)
 * - URL relative  "/uploads/img.jpg"  → "http://localhost:8081/uploads/img.jpg"
 * - URL complète  "http://..."        → inchangée
 * - null/undefined                    → ''
 */
@Pipe({ name: 'imageUrl' })
export class ImageUrlPipe implements PipeTransform {

  private readonly backendBase = environment.apiUrl.replace('/api', '');

  transform(url: string | null | undefined): string {
    if (!url) return '';

    // Base64 → retourner tel quel
    if (url.startsWith('data:')) {
      return url;
    }

    // Remplacer via.placeholder.com par une image de légumes/fruits générique
    if (url.includes('via.placeholder.com') || url.includes('placeholder.com')) {
      // Extraire le texte du produit depuis l'URL si possible
      const textMatch = url.match(/text=([^&]+)/);
      const text = textMatch ? decodeURIComponent(textMatch[1].replace(/\+/g, ' ')) : 'Produit';
      // Utiliser une image de nourriture depuis unsplash (fiable)
      const seed = this.hashCode(text);
      return `https://picsum.photos/seed/${Math.abs(seed)}/400/400`;
    }

    // Déjà une URL complète (http ou https)
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    // URL relative → préfixer avec l'URL du backend
    const path = url.startsWith('/') ? url : `/${url}`;
    return `${this.backendBase}${path}`;
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  }
}
