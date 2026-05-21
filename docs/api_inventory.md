# MegaMall API Inventory

이 문서는 런타임 Swagger/OpenAPI 서비스를 대체하는 정적 API 목록이다.

- Total REST endpoints: 103
- Runtime Swagger UI, ReDoc, OpenAPI JSON are disabled.

## admin

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/admin/audit-logs` | Admin Audit Logs |
| `POST` | `/api/v1/admin/coupons` | Admin Create Coupon |
| `POST` | `/api/v1/admin/notices` | Admin Create Notice |
| `GET` | `/api/v1/admin/orders` | Admin Orders |
| `PATCH` | `/api/v1/admin/orders/{orderId}/status` | Admin Update Order Status |
| `GET` | `/api/v1/admin/reports/sales` | Admin Sales Report |
| `GET` | `/api/v1/admin/security/events` | Admin Security Events |
| `GET` | `/api/v1/admin/users` | Admin Users |
| `GET` | `/api/v1/admin/users/{userId}` | Admin User Detail |
| `PATCH` | `/api/v1/admin/users/{userId}/status` | Admin Update User Status |

## auth

| Method | Path | Operation |
| --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Login |
| `POST` | `/api/v1/auth/logout` | Logout |
| `GET` | `/api/v1/auth/me` | Me |
| `POST` | `/api/v1/auth/mfa/verify` | Mfa Verify |
| `POST` | `/api/v1/auth/password/reset-confirm` | Password Reset Confirm |
| `POST` | `/api/v1/auth/password/reset-request` | Password Reset Request |
| `POST` | `/api/v1/auth/refresh` | Refresh |
| `POST` | `/api/v1/auth/register` | Register |
| `GET` | `/api/v1/auth/sessions` | Sessions |
| `DELETE` | `/api/v1/auth/sessions/{sessionId}` | Delete Session |

## cart

| Method | Path | Operation |
| --- | --- | --- |
| `DELETE` | `/api/v1/cart` | Clear Cart |
| `GET` | `/api/v1/cart` | Get Cart |
| `POST` | `/api/v1/cart/coupons` | Apply Coupon |
| `DELETE` | `/api/v1/cart/coupons/{couponId}` | Remove Coupon |
| `POST` | `/api/v1/cart/items` | Add Cart Item |
| `DELETE` | `/api/v1/cart/items/{itemId}` | Delete Cart Item |
| `PATCH` | `/api/v1/cart/items/{itemId}` | Update Cart Item |
| `POST` | `/api/v1/cart/merge` | Merge Cart |
| `POST` | `/api/v1/cart/save-for-later` | Save For Later |
| `GET` | `/api/v1/cart/summary` | Cart Summary |

## catalog

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/categories` | List Categories |
| `GET` | `/api/v1/categories/{categoryId}/products` | List Category Products |
| `GET` | `/api/v1/products` | List Products |
| `POST` | `/api/v1/products/compare` | Compare Products |
| `GET` | `/api/v1/products/{productId}` | Get Product Detail |
| `GET` | `/api/v1/products/{productId}/price` | Get Product Price |
| `GET` | `/api/v1/products/{productId}/recommendations` | Get Recommendations |
| `GET` | `/api/v1/products/{productId}/stock` | Get Product Stock |
| `GET` | `/api/v1/search/products` | Search Products |
| `GET` | `/api/v1/search/suggestions` | Search Suggestions |

## content

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/content/pages/{slug}` | Get Content Page |
| `POST` | `/api/v1/content/templates/preview` | Preview Content Template |
| `GET` | `/api/v1/faqs` | List Faqs |
| `GET` | `/api/v1/notices` | List Notices |
| `GET` | `/api/v1/notices/{noticeId}` | Get Notice |

## files

| Method | Path | Operation |
| --- | --- | --- |
| `POST` | `/api/v1/files/upload` | Upload File |
| `DELETE` | `/api/v1/files/{fileId}` | Delete File |
| `GET` | `/api/v1/files/{fileId}` | Get File Metadata |
| `POST` | `/api/v1/images/profile` | Upload Profile Image |

## integrations

| Method | Path | Operation |
| --- | --- | --- |
| `POST` | `/api/v1/integrations/preview` | Preview Integration |

## membership

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/membership/points` | Membership Points |
| `GET` | `/api/v1/membership/status` | Membership Status |

## orders

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/orders` | List Orders |
| `POST` | `/api/v1/orders` | Create Order |
| `GET` | `/api/v1/orders/{orderId}` | Get Order |
| `POST` | `/api/v1/orders/{orderId}/cancel` | Cancel Order |
| `PATCH` | `/api/v1/orders/{orderId}/delivery-address` | Update Delivery Address |
| `GET` | `/api/v1/orders/{orderId}/invoice` | Get Invoice |
| `POST` | `/api/v1/orders/{orderId}/reorder` | Reorder |
| `POST` | `/api/v1/orders/{orderId}/return-request` | Return Request |
| `GET` | `/api/v1/orders/{orderId}/shipments` | List Order Shipments |
| `GET` | `/api/v1/shipments/{shipmentId}/tracking` | Shipment Tracking |

## partner

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/partner/orders` | Partner Orders |
| `GET` | `/api/v1/partner/orders/{orderId}` | Partner Order Detail |
| `GET` | `/api/v1/partner/products` | Partner Products |
| `POST` | `/api/v1/partner/products` | Create Partner Product |
| `PATCH` | `/api/v1/partner/products/{productId}` | Update Partner Product |
| `POST` | `/api/v1/partner/products/{productId}/stock` | Update Partner Stock |
| `GET` | `/api/v1/partner/profile` | Partner Profile |
| `GET` | `/api/v1/partner/settlements` | Partner Settlements |
| `GET` | `/api/v1/partner/settlements/{settlementId}` | Partner Settlement Detail |
| `POST` | `/api/v1/partner/shipments` | Create Partner Shipment |

## payments

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/coupons` | List Coupons |
| `POST` | `/api/v1/coupons/redeem` | Redeem Coupon |
| `GET` | `/api/v1/payment-methods` | List Payment Methods |
| `POST` | `/api/v1/payment-methods` | Create Payment Method |
| `DELETE` | `/api/v1/payment-methods/{methodId}` | Delete Payment Method |
| `POST` | `/api/v1/payments/authorize` | Authorize Payment |
| `POST` | `/api/v1/payments/capture` | Capture Payment |
| `POST` | `/api/v1/payments/webhook/pg` | Payment Webhook |
| `GET` | `/api/v1/payments/{paymentId}` | Get Payment |
| `POST` | `/api/v1/payments/{paymentId}/refund` | Refund Payment |

## reviews-support

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/products/{productId}/reviews` | List Reviews |
| `POST` | `/api/v1/products/{productId}/reviews` | Create Review |
| `DELETE` | `/api/v1/reviews/{reviewId}` | Delete Review |
| `PATCH` | `/api/v1/reviews/{reviewId}` | Update Review |
| `POST` | `/api/v1/reviews/{reviewId}/report` | Report Review |
| `POST` | `/api/v1/support/chatbot/message` | Support Chatbot Message |
| `GET` | `/api/v1/support/tickets` | List Support Tickets |
| `POST` | `/api/v1/support/tickets` | Create Support Ticket |
| `GET` | `/api/v1/support/tickets/{ticketId}` | Get Support Ticket |
| `POST` | `/api/v1/support/tickets/{ticketId}/messages` | Create Ticket Message |

## system

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/system/capabilities` | Get System Capabilities |
| `GET` | `/api/v1/system/health` | Get System Health |

## users

| Method | Path | Operation |
| --- | --- | --- |
| `GET` | `/api/v1/users/me` | Get My Profile |
| `PATCH` | `/api/v1/users/me` | Update My Profile |
| `GET` | `/api/v1/users/me/addresses` | List My Addresses |
| `POST` | `/api/v1/users/me/addresses` | Create My Address |
| `DELETE` | `/api/v1/users/me/addresses/{addressId}` | Delete My Address |
| `PATCH` | `/api/v1/users/me/addresses/{addressId}` | Update My Address |
| `PATCH` | `/api/v1/users/me/consents` | Update My Consents |
| `POST` | `/api/v1/users/me/email` | Update My Email |
| `GET` | `/api/v1/users/{userId}` | Get User By Id |
