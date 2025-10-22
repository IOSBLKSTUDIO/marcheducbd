import { Order, OrderStatus } from '@/types';

/**
 * Service d'envoi d'emails pour les notifications de commande
 *
 * NOTE: Ce service utilise actuellement des console.log pour le développement.
 * Pour la production, il faut intégrer un vrai service d'email comme:
 * - Resend (recommandé, facile à utiliser)
 * - SendGrid
 * - Mailgun
 * - Firebase Extensions (Trigger Email)
 *
 * Pour intégrer Resend par exemple:
 * 1. npm install resend
 * 2. Créer un compte sur resend.com
 * 3. Obtenir une clé API
 * 4. Remplacer les console.log par des appels à l'API Resend
 */

interface EmailData {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Fonction d'envoi d'email (actuellement en mode développement)
 * À remplacer par une vraie implémentation pour la production
 */
const sendEmail = async (emailData: EmailData): Promise<void> => {
  // MODE DÉVELOPPEMENT: Log uniquement
  console.log('📧 Email à envoyer:', {
    to: emailData.to,
    subject: emailData.subject,
    preview: emailData.text?.substring(0, 100) + '...',
  });

  // TODO: Pour la production, décommenter et configurer:
  /*
  import { Resend } from 'resend';
  const resend = new Resend(process.env.RESEND_API_KEY);

  await resend.emails.send({
    from: 'Marché du CBD <commandes@marcheducbd.fr>',
    to: emailData.to,
    subject: emailData.subject,
    html: emailData.html,
  });
  */
};

/**
 * Template HTML de base pour les emails
 */
const getEmailTemplate = (content: string): string => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 8px 8px 0 0;
          }
          .content {
            background: #f9f9f9;
            padding: 30px;
            border-radius: 0 0 8px 8px;
          }
          .button {
            display: inline-block;
            padding: 12px 24px;
            background: #2e7d32;
            color: white !important;
            text-decoration: none;
            border-radius: 4px;
            margin: 20px 0;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 12px;
          }
          .status-badge {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 4px;
            font-weight: bold;
            margin: 10px 0;
          }
          .status-pending { background: #fff3cd; color: #856404; }
          .status-processing { background: #cfe2ff; color: #084298; }
          .status-shipped { background: #d1ecf1; color: #0c5460; }
          .status-delivered { background: #d4edda; color: #155724; }
          .status-cancelled { background: #f8d7da; color: #721c24; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🌿 Marché du CBD</h1>
        </div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          <p>Marché du CBD - Vos produits CBD de qualité</p>
          <p>Si vous avez des questions, contactez-nous à support@marcheducbd.fr</p>
        </div>
      </body>
    </html>
  `;
};

/**
 * Envoyer un email de confirmation de commande
 */
export const sendOrderConfirmationEmail = async (order: Order): Promise<void> => {
  const statusLabels = {
    pending: 'En attente',
    processing: 'En cours',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée',
  };

  const deliveryMethods = {
    home: 'Livraison à domicile',
    relay: 'Point relais',
    express: 'Livraison express',
  };

  const content = `
    <h2>Merci pour votre commande ! 🎉</h2>
    <p>Bonjour ${order.customerName},</p>
    <p>Nous avons bien reçu votre commande <strong>#${order.id.slice(0, 8).toUpperCase()}</strong>.</p>

    <div class="status-badge status-${order.status}">
      ${statusLabels[order.status]}
    </div>

    <h3>Détails de la commande</h3>
    <table style="width: 100%; border-collapse: collapse;">
      ${order.items.map(item => `
        <tr style="border-bottom: 1px solid #ddd;">
          <td style="padding: 10px;">${item.product.name}</td>
          <td style="padding: 10px; text-align: center;">x${item.quantity}</td>
          <td style="padding: 10px; text-align: right;">${(item.product.price * item.quantity).toFixed(2)} €</td>
        </tr>
      `).join('')}
      <tr style="font-weight: bold;">
        <td colspan="2" style="padding: 10px;">Total</td>
        <td style="padding: 10px; text-align: right;">${order.total.toFixed(2)} €</td>
      </tr>
    </table>

    <h3>Livraison</h3>
    <p><strong>${deliveryMethods[order.deliveryMethod]}</strong></p>
    ${order.deliveryMethod === 'relay' && order.shippingAddress.relayPointName ? `
      <p>Point relais: ${order.shippingAddress.relayPointName}</p>
    ` : ''}
    <p>
      ${order.shippingAddress.street}<br>
      ${order.shippingAddress.postalCode} ${order.shippingAddress.city}<br>
      ${order.shippingAddress.country}
    </p>

    <p>Nous vous tiendrons informé de l'avancement de votre commande par email.</p>
    <p>À très bientôt,<br>L'équipe Marché du CBD</p>
  `;

  const text = `Merci pour votre commande #${order.id.slice(0, 8).toUpperCase()}! Nous vous tiendrons informé de l'avancement.`;

  await sendEmail({
    to: order.customerEmail,
    subject: `Confirmation de commande #${order.id.slice(0, 8).toUpperCase()}`,
    html: getEmailTemplate(content),
    text,
  });
};

/**
 * Envoyer un email de changement de statut
 */
export const sendStatusChangeEmail = async (
  order: Order,
  newStatus: OrderStatus,
  note?: string
): Promise<void> => {
  const statusLabels = {
    pending: 'En attente',
    processing: 'En cours de préparation',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée',
  };

  const statusMessages = {
    pending: 'Votre commande a été enregistrée et est en attente de traitement.',
    processing: 'Votre commande est en cours de préparation dans nos entrepôts.',
    shipped: 'Votre commande a été expédiée ! Vous devriez la recevoir sous peu.',
    delivered: 'Votre commande a été livrée avec succès. Nous espérons que vous apprécierez vos produits !',
    cancelled: 'Votre commande a été annulée. Si vous avez des questions, contactez-nous.',
  };

  const content = `
    <h2>Mise à jour de votre commande</h2>
    <p>Bonjour ${order.customerName},</p>
    <p>Le statut de votre commande <strong>#${order.id.slice(0, 8).toUpperCase()}</strong> a été mis à jour.</p>

    <div class="status-badge status-${newStatus}">
      ${statusLabels[newStatus]}
    </div>

    <p>${statusMessages[newStatus]}</p>
    ${note ? `<p><em>Note: ${note}</em></p>` : ''}

    ${newStatus === 'cancelled' ? `
      <p><strong>Les points de fidélité utilisés pour cette commande ont été remboursés sur votre compte.</strong></p>
    ` : ''}

    <p>Merci de votre confiance,<br>L'équipe Marché du CBD</p>
  `;

  const text = `Votre commande #${order.id.slice(0, 8).toUpperCase()} est maintenant ${statusLabels[newStatus]}.`;

  await sendEmail({
    to: order.customerEmail,
    subject: `Commande #${order.id.slice(0, 8).toUpperCase()} - ${statusLabels[newStatus]}`,
    html: getEmailTemplate(content),
    text,
  });
};

/**
 * Envoyer un email avec le numéro de suivi
 */
export const sendTrackingEmail = async (
  order: Order,
  trackingNumber: string,
  trackingUrl?: string
): Promise<void> => {
  const content = `
    <h2>Votre commande est en route ! 📦</h2>
    <p>Bonjour ${order.customerName},</p>
    <p>Votre commande <strong>#${order.id.slice(0, 8).toUpperCase()}</strong> a été expédiée.</p>

    <div style="background: #f0fdf4; border: 2px solid #22c55e; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <p style="margin: 0; color: #15803d; font-weight: bold;">Numéro de suivi</p>
      <p style="margin: 10px 0; font-size: 18px; font-family: monospace;">${trackingNumber}</p>
      ${trackingUrl ? `
        <a href="${trackingUrl}" class="button">
          Suivre ma commande
        </a>
      ` : ''}
    </div>

    <p>Vous pouvez suivre l'avancement de votre livraison avec ce numéro de suivi.</p>
    <p>Merci pour votre achat,<br>L'équipe Marché du CBD</p>
  `;

  const text = `Votre commande #${order.id.slice(0, 8).toUpperCase()} a été expédiée. Numéro de suivi: ${trackingNumber}`;

  await sendEmail({
    to: order.customerEmail,
    subject: `📦 Votre commande #${order.id.slice(0, 8).toUpperCase()} a été expédiée`,
    html: getEmailTemplate(content),
    text,
  });
};

/**
 * Envoyer un email de livraison confirmée
 */
export const sendDeliveryConfirmationEmail = async (order: Order): Promise<void> => {
  const content = `
    <h2>Livraison confirmée ! ✅</h2>
    <p>Bonjour ${order.customerName},</p>
    <p>Votre commande <strong>#${order.id.slice(0, 8).toUpperCase()}</strong> a été livrée avec succès.</p>

    <div style="background: #f0fdf4; border: 2px solid #22c55e; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
      <p style="font-size: 48px; margin: 0;">✅</p>
      <p style="margin: 10px 0; font-size: 18px; color: #15803d; font-weight: bold;">Livraison réussie</p>
    </div>

    <p>Nous espérons que vous apprécierez vos produits CBD de qualité !</p>
    <p>N'hésitez pas à nous laisser un avis ou à nous contacter si vous avez des questions.</p>

    <p>Profitez de vos produits et à bientôt,<br>L'équipe Marché du CBD 🌿</p>
  `;

  const text = `Votre commande #${order.id.slice(0, 8).toUpperCase()} a été livrée avec succès !`;

  await sendEmail({
    to: order.customerEmail,
    subject: `✅ Livraison confirmée - Commande #${order.id.slice(0, 8).toUpperCase()}`,
    html: getEmailTemplate(content),
    text,
  });
};
