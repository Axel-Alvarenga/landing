# 🛍️ ARAE - Creador de Tiendas Online

ARAE es una plataforma SaaS (Software as a Service) multi-tenant que permite a emprendedores y comercios crear y administrar su propia tienda online en minutos, sin necesidad de conocimientos de programación.

El objetivo es ofrecer una herramienta rápida y completa para publicar productos, recibir pedidos por WhatsApp con reserva automática de inventario y gestionar ventas desde un solo lugar.

## ✨ Características principales

### 🏪 Creación y personalización de tiendas
- Registro modular en 4 pasos (datos del negocio, contacto, diseño y selección de plan).
- Más de 20 plantillas adaptadas a distintos rubros con vista previa en vivo antes de aplicar.
- Personalización de la tienda mediante subida de logo.
- Generación de código QR descargable para compartir la tienda en locales físicos o redes sociales.

### 📦 Gestión de productos e inventario
- Panel de administración para agregar, editar, eliminar y ajustar stock rápidamente.
- Carga de imágenes con optimización y redimensionado automático.
- Campos personalizados dinámicos por tienda (talles, colores, variantes, etc.).
- Importación masiva de productos mediante archivos CSV.
- Categorías dinámicas para organizar el catálogo.

### 🛒 Experiencia de compra pública (`/t/[slug]`)
- Catálogo público responsive con búsqueda y filtros por categorías y campos personalizados.
- Modal de detalle de producto con selección de variantes.
- Carrito de compras lateral con persistencia en el navegador.
- Validación de productos y disponibilidad de stock en el servidor antes de registrar un pedido.
- Envío automático del resumen del pedido formateado hacia el WhatsApp de la tienda.

### 📋 Gestión de pedidos y reserva de stock
- Panel de pedidos en tiempo real con filtros por estado (`Pendiente`, `Vendido`, `Cancelado`) y buscador.
- **Reserva inmediata de inventario:** al crearse un pedido (`PENDING`), el stock se descuenta atómicamente mediante transacciones `Serializable` para evitar sobreventas.
- Confirmación de venta y cancelación mediante modales de confirmación personalizados.
- Devolución automática de unidades al inventario cuando se cancela un pedido (pendiente o vendido).
- Registro de fechas de venta y cancelación, con historial ordenado cronológicamente.

### 💳 Planes y suscripciones
- **Prueba Gratuita:** 7 días completos sin costo ni tarjeta requerida.
- **Plan Pro (Gs. 70.000 / mes):** tienda activa sin interrupciones, cero comisiones por venta, período de gracia de 2 días y verificación de pago mediante transferencia bancaria y WhatsApp.
- Modal interactivo de precios y métodos de pago desde la landing page y selección directa al finalizar el registro.

### 🔐 Seguridad y producción
- Autenticación de usuarios mediante Supabase Auth con cierre de sesión automático al abandonar el dashboard.
- Protección de endpoints privados mediante tokens Bearer y verificación estricta de propiedad de tienda.
- Rate limiting en endpoints críticos (Upstash Redis) y protección anti-bots con Google reCAPTCHA v3.
- Almacenamiento de imágenes mediante Supabase Storage.
- Configuración SEO lista para producción (`robots.txt` y `sitemap.xml` dinámico).

## 🛠️ Stack tecnológico

| Tecnología | Uso |
|---|---|
| Next.js 16.4.6 (App Router) | Frontend, API Routes y SSR |
| React & TypeScript | Interfaces de usuario y tipado estricto |
| Tailwind CSS v4 | Estilos y diseño responsive |
| Prisma ORM | Acceso y transacciones sobre base de datos |
| PostgreSQL (Supabase) | Base de datos relacional |
| Supabase Auth & Storage | Autenticación y almacenamiento de archivos |
| Upstash Redis | Rate limiting de peticiones |
| Google reCAPTCHA v3 | Protección contra registros automatizados |

## 🚀 Instalación y ejecución local

### 1. Clonar el repositorio

```bash
git clone [https://github.com/TU_USUARIO/TU_REPO.git](https://github.com/TU_USUARIO/TU_REPO.git)
cd TU_REPO