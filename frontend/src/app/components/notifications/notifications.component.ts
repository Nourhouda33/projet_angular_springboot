import { Component, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NotificationService } from '../../services/notification.service';
import { Notification } from '../../models';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit, OnDestroy {

  notifications: Notification[] = [];
  count: number = 0;
  isOpen: boolean = false;

  private destroy$ = new Subject<void>();

  constructor(
    private notifService: NotificationService,
    private router: Router,
    private elRef: ElementRef
  ) {}

  ngOnInit(): void {
    this.notifService.getNotifications$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(list => this.notifications = list);

    this.notifService.getCount$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(c => this.count = c);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }

  // Fermer si clic en dehors
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }

  onNotifClick(notif: Notification): void {
    if (!notif.lue) {
      this.notifService.marquerLue(notif.id).subscribe();
    }
    this.isOpen = false;
    if (notif.lien) {
      this.router.navigateByUrl(notif.lien);
    }
  }

  marquerToutesLues(): void {
    this.notifService.marquerToutesLues().subscribe();
  }

  supprimer(event: MouseEvent, id: number): void {
    event.stopPropagation();
    this.notifService.supprimer(id).subscribe();
  }

  getIcon(type: string): string {
    const icons: Record<string, string> = {
      ORDER_UPDATE: '📦',
      PROMO:        '🏷️',
      STOCK:        '⚠️',
      MESSAGE:      '💬',
      SYSTEM:       '🔔',
    };
    return icons[type] ?? '🔔';
  }

  getTimeAgo(dateStr: string): string {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diff < 60)   return 'À l\'instant';
    if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
    return `Il y a ${Math.floor(diff / 86400)}j`;
  }

  get nonLues(): Notification[] {
    return this.notifications.filter(n => !n.lue);
  }

  get recentes(): Notification[] {
    return this.notifications.slice(0, 8);
  }
}
