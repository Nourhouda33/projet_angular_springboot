import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LayoutComponent } from './components/layout/layout.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { ProductsComponent } from './components/products/products.component';
import { ProductDetailsComponent } from './components/product-details/product-details.component';
import { CartComponent } from './components/cart/cart.component';
import { CheckoutComponent } from './components/checkout/checkout.component';
import { OrdersComponent } from './components/orders/orders.component';
import { ProfileComponent } from './components/profile/profile.component';
import { UsersComponent } from './components/users/users.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ManageProductsComponent } from './components/manage-products/manage-products.component';
import { ManageCategoriesComponent } from './components/manage-categories/manage-categories.component';
import { AdminCouponsComponent } from './components/admin-coupons/admin-coupons.component';
import { SellerCouponsComponent } from './components/seller-coupons/seller-coupons.component';
import { ContactComponent } from './components/contact/contact.component';
import { AdminReviewsComponent } from './components/admin-reviews/admin-reviews.component';
import { AuthGuard, RoleGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '',               redirectTo: '/products', pathMatch: 'full' },
  { path: 'login',          component: LoginComponent },
  { path: 'register',       component: RegisterComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password',  component: ResetPasswordComponent },
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'products',          component: ProductsComponent },
      { path: 'products/:id',      component: ProductDetailsComponent },
      { path: 'cart',              component: CartComponent,             canActivate: [AuthGuard] },
      { path: 'checkout',          component: CheckoutComponent,         canActivate: [AuthGuard] },
      { path: 'orders',            component: OrdersComponent,           canActivate: [AuthGuard] },
      { path: 'profile',           component: ProfileComponent,          canActivate: [AuthGuard] },
      { path: 'users',             component: UsersComponent,            canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMIN'] } },
      { path: 'all-orders',        component: OrdersComponent,           canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMIN'] } },
      { path: 'dashboard',         component: DashboardComponent,        canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMIN', 'SELLER'] } },
      { path: 'manage-products',   component: ManageProductsComponent,   canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMIN', 'SELLER'] } },
      { path: 'manage-products/new', component: ManageProductsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMIN', 'SELLER'] } },
      { path: 'manage-categories', component: ManageCategoriesComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMIN'] } },
      { path: 'admin/coupons',     component: AdminCouponsComponent,     canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMIN'] } },
      { path: 'admin/reviews',     component: AdminReviewsComponent,     canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMIN'] } },
      { path: 'seller/coupons',    component: SellerCouponsComponent,    canActivate: [AuthGuard, RoleGuard], data: { roles: ['SELLER'] } },
      { path: 'contact',           component: ContactComponent },
    ]
  },
  { path: '**', redirectTo: '/products' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
