import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { PrismaModule } from './common/prisma/prisma.module';
import { ConfigModule } from './config/config.module';
import { AddressesModule } from './modules/addresses/addresses.module';
import { AuditInterceptor } from './modules/audit/audit.interceptor';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from './modules/auth/guards/roles.guard';
import { BannersModule } from './modules/banners/banners.module';
import { BootstrapModule } from './modules/bootstrap/bootstrap.module';
import { BrandsModule } from './modules/brands/brands.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { CollectionsModule } from './modules/collections/collections.module';
import { CouponsModule } from './modules/coupons/coupons.module';
import { CustomersModule } from './modules/customers/customers.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { FabricsModule } from './modules/fabrics/fabrics.module';
import { FaqModule } from './modules/faq/faq.module';
import { HealthModule } from './modules/health/health.module';
import { KitsModule } from './modules/kits/kits.module';
import { MailModule } from './modules/mail/mail.module';
import { MediaModule } from './modules/media/media.module';
import { NavModule } from './modules/nav/nav.module';
import { NewsletterModule } from './modules/newsletter/newsletter.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { OrdersModule } from './modules/orders/orders.module';
import { PagesModule } from './modules/pages/pages.module';
import { PasswordResetModule } from './modules/password-reset/password-reset.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ProductsModule } from './modules/products/products.module';
import { ReportsModule } from './modules/reports/reports.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { SettingsModule } from './modules/settings/settings.module';
import { ShippingModule } from './modules/shipping/shipping.module';
import { StockAlertsModule } from './modules/stock-alerts/stock-alerts.module';
import { StockMovementsModule } from './modules/stock-movements/stock-movements.module';
import { StorageModule } from './modules/storage/storage.module';
import { TwoFactorModule } from './modules/two-factor/two-factor.module';
import { UsersModule } from './modules/users/users.module';
import { WebhooksModule } from './modules/webhooks/webhooks.module';
import { WishlistModule } from './modules/wishlist/wishlist.module';

/**
 * Módulo raiz da aplicação.
 *
 * Compõe os módulos de infraestrutura (configuração, banco, storage) e de
 * domínio (autenticação, usuários, catálogo). Registra de forma global, na
 * ordem correta de execução, os comportamentos transversais:
 *
 *   1. `JwtAuthGuard`    — exige autenticação (exceto rotas `@Public`).
 *   2. `RolesGuard`      — aplica RBAC sobre o usuário já autenticado.
 *   3. Interceptors      — logging e padronização do envelope de resposta.
 *   4. Filtro            — contrato único de erro.
 */
@Module({
  imports: [
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1_000, limit: 10 },
      { name: 'medium', ttl: 10_000, limit: 60 },
      { name: 'long', ttl: 60_000, limit: 300 },
    ]),
    ConfigModule,
    PrismaModule,
    StorageModule,
    BootstrapModule,
    HealthModule,
    AuthModule,
    UsersModule,
    CategoriesModule,
    CollectionsModule,
    ProductsModule,
    KitsModule,
    BannersModule,
    BrandsModule,
    FabricsModule,
    SettingsModule,
    MediaModule,
    DashboardModule,
    OrdersModule,
    CouponsModule,
    WishlistModule,
    StockAlertsModule,
    ReviewsModule,
    CustomersModule,
    StockMovementsModule,
    ReportsModule,
    NotificationsModule,
    ShippingModule,
    MailModule,
    AddressesModule,
    PasswordResetModule,
    PagesModule,
    FaqModule,
    AuditModule,
    TwoFactorModule,
    PaymentsModule,
    NavModule,
    NewsletterModule,
    WebhooksModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
