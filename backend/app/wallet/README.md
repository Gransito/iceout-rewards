# Integraciones Wallet — siguiente fase

## Apple Wallet
- Crear Pass Type ID y certificado desde Apple Developer.
- Firmar cada paquete `.pkpass`.
- Añadir `webServiceURL` y `authenticationToken`.
- Implementar registro de dispositivos, consulta de pases modificados y descarga de pase actualizado.
- Enviar notificaciones APNs al cambiar el saldo.
- Guardar certificados y claves fuera del repositorio (secret manager).

## Google Wallet
- Crear cuenta de emisor en Google Wallet Business Console.
- Habilitar Google Wallet API y una cuenta de servicio.
- Crear una `LoyaltyClass` para ICEOUT y un `LoyaltyObject` por cliente.
- Crear enlace JWT Add to Google Wallet.
- Al cambiar el saldo, hacer `PATCH` del `LoyaltyObject`.

No incluir archivos `.p12`, claves privadas, JSON de cuenta de servicio ni tokens en Git.
