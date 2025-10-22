'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Container,
  Title,
  Text,
  AppShell,
  Paper,
  Stack,
  Button,
  Group,
  Card,
  ThemeIcon,
  Textarea,
  TextInput,
  Select,
  Alert,
  Transition,
  Divider,
  Loader,
  Center,
  Badge,
  Radio,
  FileInput,
  Progress,
  ActionIcon,
} from '@mantine/core';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { LoadingButton } from '@/components/LoadingButton';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  IconMessageCircle,
  IconMail,
  IconPackage,
  IconTruck,
  IconCreditCard,
  IconUser,
  IconHelp,
  IconCheck,
  IconArrowLeft,
  IconList,
  IconClock,
  IconAlertCircle,
  IconPaperclip,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import {
  createSupportTicket,
  markTicketAsReadByUser,
  addMessageToTicket,
} from '@/lib/services/support.service';
import {
  uploadSupportAttachment,
  validateSupportAttachment,
} from '@/lib/services/storage.service';
import { getUserOrders } from '@/lib/services/orders.service';
import { useAuth } from '@/lib/AuthContext';
import type { SupportTicketCategory, Order, SupportTicket } from '@/types';

interface ChatMessage {
  from: 'bot' | 'user';
  text: string;
  options?: { label: string; value: string; action?: string }[];
}

// Base de connaissance FAQ
const FAQ_RESPONSES = {
  order_status: {
    question: "Où est ma commande ?",
    answer: "Vous pouvez suivre l'état de votre commande dans la section 'Mon compte' > 'Mes commandes'. Si votre commande a été expédiée, vous y trouverez le numéro de suivi.",
    helpful: true,
  },
  order_cancel: {
    question: "Comment annuler ma commande ?",
    answer: "Les commandes peuvent être annulées dans les 2 heures suivant la validation si elles n'ont pas encore été préparées. Allez dans 'Mon compte' > 'Mes commandes' et cliquez sur la commande concernée.",
    helpful: true,
  },
  delivery_time: {
    question: "Quels sont les délais de livraison ?",
    answer: "• Livraison standard : 3-5 jours ouvrés\n• Point relais : 2-4 jours ouvrés\n• Livraison express : 24-48h\n\nLivraison gratuite dès 50€ d'achat (sauf express).",
    helpful: true,
  },
  delivery_relay: {
    question: "Comment fonctionne la livraison en point relais ?",
    answer: "Lors de votre commande, sélectionnez l'option 'Point relais' et choisissez le point le plus proche. Vous recevrez un email/SMS dès que votre colis y sera disponible. Vous avez 14 jours pour le récupérer.",
    helpful: true,
  },
  product_quality: {
    question: "Question sur la qualité d'un produit",
    answer: "Tous nos produits CBD sont certifiés, testés en laboratoire et conformes à la législation française (THC < 0,3%). Chaque produit dispose d'une fiche détaillée avec analyses et certificats.",
    helpful: true,
  },
  product_usage: {
    question: "Comment utiliser les produits CBD ?",
    answer: "Les conseils d'utilisation sont disponibles sur chaque fiche produit. Commencez toujours par de faibles doses et augmentez progressivement. En cas de doute, consultez un professionnel de santé.",
    helpful: true,
  },
  payment_methods: {
    question: "Quels moyens de paiement acceptez-vous ?",
    answer: "Nous acceptons :\n• Cartes bancaires (Visa, Mastercard)\n• PayPal\n• Virement bancaire\n• Paiement en 3x sans frais (à partir de 100€)",
    helpful: true,
  },
  payment_secure: {
    question: "Le paiement est-il sécurisé ?",
    answer: "Oui, tous les paiements sont sécurisés via protocole SSL. Vos données bancaires ne transitent jamais par nos serveurs, elles sont directement envoyées à nos partenaires de paiement certifiés PCI-DSS.",
    helpful: true,
  },
  account_points: {
    question: "Comment fonctionne le programme de fidélité ?",
    answer: "Gagnez 1 point par euro dépensé ! Les points peuvent être utilisés pour réduire le montant de vos prochaines commandes (100 points = 10€). Plus vous commandez, plus vous montez de niveau et débloquez d'avantages exclusifs.",
    helpful: true,
  },
};

function SupportPageContent() {
  const { user, userProfile } = useAuth();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<'welcome' | 'category' | 'chatbot' | 'tickets' | 'ticketDetail'>('welcome');
  const [selectedCategory, setSelectedCategory] = useState<SupportTicketCategory | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatbotPath, setChatbotPath] = useState<string[]>([]);
  const [showContactForm, setShowContactForm] = useState(false);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [userTickets, setUserTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyFiles, setReplyFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [sendingReply, setSendingReply] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const form = useForm({
    initialValues: {
      name: '',
      email: '',
      orderId: '',
      subject: '',
      message: '',
    },
    validate: {
      name: (value) => (value.length < 2 ? 'Nom requis' : null),
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Email invalide'),
      subject: (value) => (value.length < 5 ? 'Sujet trop court' : null),
      message: (value) => (value.length < 20 ? 'Message trop court (minimum 20 caractères)' : null),
    },
  });

  // Mettre à jour automatiquement les infos du formulaire quand l'utilisateur est chargé
  useEffect(() => {
    if (user && userProfile) {
      const fullName = `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim();
      if (fullName && !form.values.name) {
        form.setFieldValue('name', fullName);
      }
      if (user.email && !form.values.email) {
        form.setFieldValue('email', user.email);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, userProfile]);

  // Auto-scroll vers le bas quand le chat est mis à jour
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory]);

  // Charger les commandes de l'utilisateur
  useEffect(() => {
    const loadOrders = async () => {
      if (!user?.uid) return;

      try {
        setLoadingOrders(true);
        const orders = await getUserOrders(user.uid);
        setUserOrders(orders);
      } catch (error) {
        console.error('Error loading orders:', error);
      } finally {
        setLoadingOrders(false);
      }
    };

    loadOrders();
  }, [user?.uid]);

  // Charger les tickets de l'utilisateur EN TEMPS RÉEL
  useEffect(() => {
    if (!user?.uid) {
      setUserTickets([]);
      setLoadingTickets(false);
      return;
    }

    setLoadingTickets(true);

    // Listener temps réel sur les tickets de l'utilisateur
    const ticketsRef = collection(db, 'supportTickets');
    const q = query(
      ticketsRef,
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const tickets: SupportTicket[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
            resolvedAt: data.resolvedAt?.toDate(),
            messages: data.messages?.map((msg: any) => ({
              id: msg.id,
              from: msg.from,
              content: msg.content,
              attachments: msg.attachments || [],
              createdAt: msg.createdAt?.toDate() || new Date(),
            })) || [],
          } as SupportTicket;
        });
        setUserTickets(tickets);
        setLoadingTickets(false);
      },
      (error) => {
        console.error('Error listening to user tickets:', error);
        setUserTickets([]);
        setLoadingTickets(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  // Mettre à jour selectedTicket quand userTickets change
  useEffect(() => {
    if (selectedTicket && userTickets.length > 0) {
      const updatedTicket = userTickets.find(t => t.id === selectedTicket.id);
      if (updatedTicket) {
        setSelectedTicket(updatedTicket);
      }
    }
  }, [userTickets]);

  // Gérer le paramètre orderId de l'URL
  useEffect(() => {
    const orderIdParam = searchParams.get('orderId');
    if (orderIdParam) {
      // Pré-remplir le champ orderId
      form.setFieldValue('orderId', orderIdParam);
      // Pré-sélectionner la catégorie "order" et passer au chatbot
      setSelectedCategory('order');
      setStep('chatbot');
      // Démarrer le chatbot pour les commandes
      const orderMessage: ChatMessage = {
        from: 'bot',
        text: "Je vais vous aider avec votre commande. Que souhaitez-vous faire ?",
        options: [
          { label: "Suivre ma commande", value: "order_status" },
          { label: "Annuler ma commande", value: "order_cancel" },
          { label: "Modifier ma commande", value: "contact" },
          { label: "Autre question", value: "contact" },
        ],
      };
      setChatHistory([orderMessage]);
      setChatbotPath(['order']);
    }
  }, [searchParams]);

  const categories = [
    {
      value: 'order' as SupportTicketCategory,
      label: 'Commande',
      icon: IconPackage,
      description: 'Statut, modification, annulation',
    },
    {
      value: 'delivery' as SupportTicketCategory,
      label: 'Livraison',
      icon: IconTruck,
      description: 'Suivi, délais, problèmes de livraison',
    },
    {
      value: 'product' as SupportTicketCategory,
      label: 'Produits',
      icon: IconMessageCircle,
      description: 'Qualité, informations, conseils',
    },
    {
      value: 'payment' as SupportTicketCategory,
      label: 'Paiement',
      icon: IconCreditCard,
      description: 'Moyens de paiement, sécurité',
    },
    {
      value: 'account' as SupportTicketCategory,
      label: 'Mon compte',
      icon: IconUser,
      description: 'Fidélité, connexion, données',
    },
    {
      value: 'other' as SupportTicketCategory,
      label: 'Autre',
      icon: IconHelp,
      description: 'Question générale',
    },
  ];

  const startChatbot = (category: SupportTicketCategory) => {
    setSelectedCategory(category);
    setStep('chatbot');

    const categoryMessages: Record<SupportTicketCategory, ChatMessage> = {
      order: {
        from: 'bot',
        text: "Je vais vous aider avec votre commande. Que souhaitez-vous faire ?",
        options: [
          { label: "Suivre ma commande", value: "order_status" },
          { label: "Annuler ma commande", value: "order_cancel" },
          { label: "Modifier ma commande", value: "contact" },
          { label: "Autre question", value: "contact" },
        ],
      },
      delivery: {
        from: 'bot',
        text: "Parlons de votre livraison. Quelle est votre question ?",
        options: [
          { label: "Délais de livraison", value: "delivery_time" },
          { label: "Point relais", value: "delivery_relay" },
          { label: "Problème de livraison", value: "contact" },
          { label: "Autre question", value: "contact" },
        ],
      },
      product: {
        from: 'bot',
        text: "Comment puis-je vous aider concernant nos produits ?",
        options: [
          { label: "Qualité et certifications", value: "product_quality" },
          { label: "Conseils d'utilisation", value: "product_usage" },
          { label: "Disponibilité d'un produit", value: "contact" },
          { label: "Autre question", value: "contact" },
        ],
      },
      payment: {
        from: 'bot',
        text: "Questions sur le paiement. Que voulez-vous savoir ?",
        options: [
          { label: "Moyens de paiement", value: "payment_methods" },
          { label: "Sécurité du paiement", value: "payment_secure" },
          { label: "Problème de paiement", value: "contact" },
          { label: "Autre question", value: "contact" },
        ],
      },
      account: {
        from: 'bot',
        text: "Question sur votre compte. De quoi s'agit-il ?",
        options: [
          { label: "Programme de fidélité", value: "account_points" },
          { label: "Problème de connexion", value: "contact" },
          { label: "Modifier mes informations", value: "contact" },
          { label: "Autre question", value: "contact" },
        ],
      },
      other: {
        from: 'bot',
        text: "Comment puis-je vous aider ?",
        options: [
          { label: "Horaires et contact", value: "contact_info" },
          { label: "Légalité du CBD", value: "cbd_legal" },
          { label: "Poser une question", value: "contact" },
        ],
      },
    };

    setChatHistory([categoryMessages[category]]);
    setChatbotPath([category]);
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'En attente',
      processing: 'En cours de préparation',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getTicketStatusLabel = (status: SupportTicket['status']) => {
    const labels = {
      new: 'Nouveau',
      in_progress: 'En cours',
      resolved: 'Résolu',
      closed: 'Fermé',
    };
    return labels[status] || status;
  };

  const getTicketStatusColor = (status: SupportTicket['status']) => {
    const colors = {
      new: 'blue',
      in_progress: 'orange',
      resolved: 'green',
      closed: 'gray',
    };
    return colors[status] || 'gray';
  };

  const getCategoryLabel = (category: SupportTicketCategory) => {
    const cat = categories.find(c => c.value === category);
    return cat?.label || category;
  };

  const viewTicketDetails = async (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    setStep('ticketDetail');

    // Marquer comme lu si l'admin a répondu
    // Le listener temps réel mettra automatiquement à jour userTickets
    if (ticket.unreadByUser && ticket.adminResponse) {
      try {
        await markTicketAsReadByUser(ticket.id);
      } catch (error) {
        console.error('Error marking ticket as read:', error);
      }
    }
  };

  const handleChatOption = (value: string) => {
    // Ajouter le choix de l'utilisateur
    setChatbotPath([...chatbotPath, value]);

    // Gestion spécifique pour les actions de commande
    if (value === 'order_status' || value === 'order_cancel') {
      // Vérifier d'abord si les commandes sont chargées
      if (loadingOrders) {
        // Ne rien faire, les boutons seront désactivés pendant le chargement
        return;
      }

      if (!user || userOrders.length === 0) {
        setChatHistory([
          ...chatHistory,
          {
            from: 'bot',
            text: user
              ? "Vous n'avez pas encore de commande. Vous devez d'abord passer une commande pour utiliser cette fonctionnalité."
              : "Vous devez être connecté et avoir au moins une commande pour utiliser cette fonctionnalité.",
          },
          {
            from: 'bot',
            text: "Puis-je vous aider avec autre chose ?",
            options: [
              { label: "Retour au menu principal", value: "restart" },
              { label: "Contacter le support", value: "contact" },
            ],
          },
        ]);
        return;
      }

      // Filtrer les commandes selon l'action
      const eligibleOrders = value === 'order_cancel'
        ? userOrders.filter((order) => order.status === 'pending' || order.status === 'processing')
        : userOrders;

      if (value === 'order_cancel' && eligibleOrders.length === 0) {
        setChatHistory([
          ...chatHistory,
          {
            from: 'bot',
            text: "Aucune de vos commandes ne peut être annulée. Seules les commandes en attente ou en cours de préparation peuvent être annulées.\n\nSi vous avez des questions sur une commande déjà expédiée, contactez notre équipe.",
          },
          {
            from: 'bot',
            text: "Que souhaitez-vous faire ?",
            options: [
              { label: "Retour au menu principal", value: "restart" },
              { label: "Contacter le support", value: "contact" },
            ],
          },
        ]);
        return;
      }

      // Demander à l'utilisateur de sélectionner une commande
      setChatHistory([
        ...chatHistory,
        {
          from: 'bot',
          text: value === 'order_status'
            ? `J'ai trouvé ${eligibleOrders.length} commande(s). Laquelle souhaitez-vous consulter ?`
            : `J'ai trouvé ${eligibleOrders.length} commande(s) éligible(s) pour l'annulation. Laquelle souhaitez-vous annuler ?`,
        },
      ]);
      return;
    }

    // Gérer la sélection d'une commande
    if (value.startsWith('selected_order_')) {
      const orderId = value.replace('selected_order_', '');
      const selectedOrder = userOrders.find((o) => o.id === orderId);

      if (!selectedOrder) {
        setChatHistory([
          ...chatHistory,
          {
            from: 'bot',
            text: "Désolé, je n'ai pas pu trouver cette commande. Veuillez réessayer.",
          },
        ]);
        return;
      }

      setSelectedOrderId(orderId);
      form.setFieldValue('orderId', orderId);

      // Afficher les détails de la commande
      const orderDate = new Date(selectedOrder.createdAt).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

      setChatHistory([
        ...chatHistory,
        {
          from: 'bot',
          text: `📦 Commande #${orderId}\n\n` +
                `📅 Date: ${orderDate}\n` +
                `💰 Montant: ${selectedOrder.total.toFixed(2)}€\n` +
                `📍 Statut: ${getStatusLabel(selectedOrder.status)}\n\n` +
                (selectedOrder.trackingNumber
                  ? `🚚 Numéro de suivi: ${selectedOrder.trackingNumber}\n\n`
                  : '') +
                `Cette commande contient ${selectedOrder.items.length} article(s).`,
        },
        {
          from: 'bot',
          text: "Que souhaitez-vous faire ?",
          options: [
            { label: "Tout est bon, merci", value: "resolved" },
            { label: "J'ai besoin d'aide", value: "contact" },
            { label: "Retour au menu", value: "restart" },
          ],
        },
      ]);
      return;
    }

    // Restart - retour au menu principal
    if (value === 'restart') {
      setStep('category');
      setChatHistory([]);
      setChatbotPath([]);
      setShowContactForm(false);
      setSelectedOrderId('');
      return;
    }

    if (value === 'contact') {
      // Passer au formulaire de contact
      setShowContactForm(true);
      setChatHistory([
        ...chatHistory,
        {
          from: 'bot',
          text: "Je vais vous mettre en contact avec notre équipe. Veuillez remplir le formulaire ci-dessous pour nous expliquer votre situation en détail.",
        },
      ]);
      return;
    }

    // Afficher la réponse FAQ
    const faq = FAQ_RESPONSES[value as keyof typeof FAQ_RESPONSES];
    if (faq) {
      setChatHistory([
        ...chatHistory,
        {
          from: 'bot',
          text: faq.answer,
        },
        {
          from: 'bot',
          text: "Cette réponse vous a-t-elle aidé ?",
          options: [
            { label: "Oui, merci !", value: "resolved" },
            { label: "Non, j'ai encore besoin d'aide", value: "contact" },
          ],
        },
      ]);
    } else if (value === 'resolved') {
      setChatHistory([
        ...chatHistory,
        {
          from: 'bot',
          text: "Parfait ! Je suis ravi d'avoir pu vous aider. 😊\n\nN'hésitez pas à revenir si vous avez d'autres questions. Bonne journée !",
        },
      ]);
    } else if (value === 'contact_info') {
      setChatHistory([
        ...chatHistory,
        {
          from: 'bot',
          text: "📞 **Contactez notre service client**\n\n" +
                "• **Email** : support@marcheducbd.fr\n" +
                "• **Téléphone** : 01 23 45 67 89\n" +
                "• **Horaires** : Lun-Ven 9h-18h, Sam 10h-16h\n\n" +
                "💬 **Temps de réponse moyen** : moins de 24h\n" +
                "📧 Pour les demandes urgentes, privilégiez le téléphone.",
        },
        {
          from: 'bot',
          text: "Avez-vous besoin d'autre chose ?",
          options: [
            { label: "Non merci", value: "resolved" },
            { label: "Oui, contacter le support", value: "contact" },
          ],
        },
      ]);
    } else if (value === 'cbd_legal') {
      setChatHistory([
        ...chatHistory,
        {
          from: 'bot',
          text: "📜 **Le CBD est-il légal en France ?**\n\n" +
                "Oui ! Le CBD est légal en France depuis 2022, à condition que :\n\n" +
                "✅ Le taux de THC soit inférieur à 0,3%\n" +
                "✅ Les produits proviennent de variétés de chanvre autorisées\n\n" +
                "🔬 **Nos garanties** :\n" +
                "• Tous nos produits sont testés en laboratoire indépendant\n" +
                "• Certificats d'analyse disponibles sur chaque fiche produit\n" +
                "• Traçabilité complète de la culture à la vente\n\n" +
                "🇫🇷 Conformité totale avec la réglementation française.",
        },
        {
          from: 'bot',
          text: "Cette information répond-elle à votre question ?",
          options: [
            { label: "Oui, merci", value: "resolved" },
            { label: "J'ai une autre question", value: "contact" },
          ],
        },
      ]);
    }
  };

  const handleSubmit = async (values: typeof form.values) => {
    console.log('🎯 handleSubmit appelé avec:', values);
    console.log('📦 Données du ticket:', {
      userId: user?.uid,
      customerName: values.name,
      customerEmail: values.email,
      orderId: values.orderId || undefined,
      category: selectedCategory || 'other',
      subject: values.subject,
      message: values.message,
      status: 'new',
      priority: 'normal',
      chatbotPath,
    });

    setSubmitting(true);
    try {
      console.log('🚀 Tentative de création du ticket...');
      const ticketId = await createSupportTicket({
        userId: user?.uid,
        customerName: values.name,
        customerEmail: values.email,
        orderId: values.orderId || undefined,
        category: selectedCategory || 'other',
        subject: values.subject,
        message: values.message,
        status: 'new',
        priority: 'normal',
        chatbotPath,
      });
      console.log('✅ Ticket créé avec succès, ID:', ticketId);

      notifications.show({
        title: 'Demande envoyée',
        message: 'Nous avons bien reçu votre demande. Notre équipe vous répondra sous 24h par email.',
        color: 'green',
        icon: <IconCheck size={18} />,
      });

      // Réinitialiser
      form.reset();
      setStep('welcome');
      setChatHistory([]);
      setChatbotPath([]);
      setShowContactForm(false);
      setSelectedCategory(null);
    } catch (error) {
      console.error('❌ Error creating support ticket:', error);
      notifications.show({
        title: 'Erreur',
        message: `Une erreur est survenue: ${error instanceof Error ? error.message : 'Erreur inconnue'}`,
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async () => {
    if (!selectedTicket || !replyMessage.trim()) return;

    setSendingReply(true);
    try {
      // Upload files if any
      const attachments = [];
      if (replyFiles.length > 0) {
        for (let i = 0; i < replyFiles.length; i++) {
          const file = replyFiles[i];

          // Validate file
          const validation = validateSupportAttachment(file);
          if (!validation.valid) {
            notifications.show({
              title: 'Fichier invalide',
              message: validation.error || 'Fichier invalide',
              color: 'red',
            });
            setSendingReply(false);
            return;
          }

          // Upload with progress
          const attachment = await uploadSupportAttachment(
            selectedTicket.id,
            file,
            (progress) => {
              setUploadProgress((prev) => ({
                ...prev,
                [file.name]: progress,
              }));
            }
          );
          attachments.push(attachment);
        }
      }

      // Send message
      await addMessageToTicket(
        selectedTicket.id,
        replyMessage,
        'user',
        attachments.length > 0 ? attachments : undefined
      );

      notifications.show({
        title: 'Réponse envoyée',
        message: 'Votre message a été envoyé à notre équipe',
        color: 'green',
        icon: <IconCheck size={18} />,
      });

      // Reset form
      setReplyMessage('');
      setReplyFiles([]);
      setUploadProgress({});
    } catch (error) {
      console.error('Error sending reply:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible d\'envoyer votre réponse',
        color: 'red',
      });
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
        <Container size="lg" py={60}>
          <Stack gap="xl">
            {/* En-tête */}
            <div>
              <Title order={1} mb="xs">
                Centre d'aide
              </Title>
              <Text c="dimmed" size="lg">
                Nous sommes là pour vous aider ! Posez-nous vos questions.
              </Text>
            </div>

            {/* Étape 1 : Bienvenue */}
            {step === 'welcome' && (
              <Transition mounted transition="fade" duration={300}>
                {(styles) => (
                  <Paper p="xl" radius="md" withBorder style={styles}>
                    <Stack gap="lg">
                      <Group gap="md">
                        <ThemeIcon size={60} radius="md" variant="light" color="blue">
                          <IconMessageCircle size={30} />
                        </ThemeIcon>
                        <div>
                          <Title order={3}>Comment pouvons-nous vous aider ?</Title>
                          <Text c="dimmed" mt="xs">
                            Posez une nouvelle question ou consultez vos demandes
                          </Text>
                        </div>
                      </Group>

                      <Group grow>
                        <Button size="lg" onClick={() => setStep('category')}>
                          Nouvelle demande
                        </Button>
                        {user && (
                          <Button
                            size="lg"
                            variant="light"
                            leftSection={<IconList size={20} />}
                            onClick={() => setStep('tickets')}
                            style={{ position: 'relative' }}
                          >
                            Mes demandes
                            {userTickets.filter(t => t.unreadByUser).length > 0 && (
                              <Badge
                                size="sm"
                                variant="filled"
                                color="red"
                                style={{
                                  position: 'absolute',
                                  top: -8,
                                  right: -8,
                                }}
                              >
                                {userTickets.filter(t => t.unreadByUser).length}
                              </Badge>
                            )}
                          </Button>
                        )}
                      </Group>
                    </Stack>
                  </Paper>
                )}
              </Transition>
            )}

            {/* Étape 2 : Sélection catégorie */}
            {step === 'category' && (
              <Transition mounted transition="fade" duration={300}>
                {(styles) => (
                  <Stack gap="md" style={styles}>
                    <Button
                      variant="subtle"
                      leftSection={<IconArrowLeft size={18} />}
                      onClick={() => setStep('welcome')}
                      style={{ width: 'fit-content' }}
                    >
                      Retour
                    </Button>

                    <Title order={3}>Choisissez une catégorie</Title>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                      {categories.map((cat) => (
                        <Card
                          key={cat.value}
                          padding="lg"
                          radius="md"
                          withBorder
                          style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                          onClick={() => startChatbot(cat.value)}
                        >
                          <Stack gap="sm">
                            <ThemeIcon size={50} radius="md" variant="light">
                              <cat.icon size={28} />
                            </ThemeIcon>
                            <div>
                              <Text fw={600} size="lg">
                                {cat.label}
                              </Text>
                              <Text size="sm" c="dimmed" mt={4}>
                                {cat.description}
                              </Text>
                            </div>
                          </Stack>
                        </Card>
                      ))}
                    </div>
                  </Stack>
                )}
              </Transition>
            )}

            {/* Étape 3 : Chatbot */}
            {step === 'chatbot' && (
              <Transition mounted transition="fade" duration={300}>
                {(styles) => (
                  <Stack gap="md" style={styles}>
                    <Button
                      variant="subtle"
                      leftSection={<IconArrowLeft size={18} />}
                      onClick={() => {
                        setStep('category');
                        setChatHistory([]);
                        setChatbotPath([]);
                        setShowContactForm(false);
                      }}
                      style={{ width: 'fit-content' }}
                    >
                      Retour aux catégories
                    </Button>

                    <Paper p="xl" radius="md" withBorder>
                      <Stack gap="lg">
                        {/* Messages du chatbot */}
                        {chatHistory.map((msg, index) => (
                          <div key={index}>
                            {msg.from === 'bot' && (
                              <Paper p="md" radius="md" style={{ background: '#f0f8ff' }}>
                                <Group gap="sm" align="start">
                                  <ThemeIcon size={32} radius="xl" variant="light">
                                    <IconMessageCircle size={18} />
                                  </ThemeIcon>
                                  <div style={{ flex: 1 }}>
                                    <Text size="sm" style={{ whiteSpace: 'pre-line' }}>
                                      {msg.text}
                                    </Text>
                                    {msg.options && (
                                      <Stack gap="xs" mt="md">
                                        {msg.options.map((option, idx) => {
                                          const isOrderOption = option.value === 'order_status' || option.value === 'order_cancel';
                                          const isLoading = isOrderOption && loadingOrders;

                                          return (
                                            <LoadingButton
                                              key={`${option.value}-${idx}`}
                                              variant="light"
                                              size="sm"
                                              onClick={() => handleChatOption(option.value)}
                                              style={{ justifyContent: 'flex-start' }}
                                              loading={isLoading}
                                              disabled={isLoading}
                                            >
                                              {option.label}
                                            </LoadingButton>
                                          );
                                        })}
                                      </Stack>
                                    )}
                                  </div>
                                </Group>
                              </Paper>
                            )}
                          </div>
                        ))}

                        {/* Liste de sélection des commandes */}
                        {(chatbotPath[chatbotPath.length - 1] === 'order_status' ||
                          chatbotPath[chatbotPath.length - 1] === 'order_cancel') &&
                         !showContactForm && (
                          <Paper p="md" radius="md" withBorder>
                            <Stack gap="md">
                              {loadingOrders ? (
                                <Center><Loader size="sm" /></Center>
                              ) : (
                                <>
                                  {(() => {
                                    const eligibleOrders = chatbotPath[chatbotPath.length - 1] === 'order_cancel'
                                      ? userOrders.filter((order) => order.status === 'pending' || order.status === 'processing')
                                      : userOrders;

                                    return eligibleOrders.map((order) => (
                                      <Card
                                        key={order.id}
                                        padding="md"
                                        radius="md"
                                        withBorder
                                        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                                        onClick={() => handleChatOption(`selected_order_${order.id}`)}
                                      >
                                        <Group justify="space-between" align="flex-start">
                                          <Stack gap="xs" style={{ flex: 1 }}>
                                            <Group gap="xs">
                                              <IconPackage size={18} />
                                              <Text fw={600} size="sm">Commande #{order.id}</Text>
                                              <Badge
                                                size="sm"
                                                color={
                                                  order.status === 'delivered' ? 'green' :
                                                  order.status === 'shipped' ? 'blue' :
                                                  order.status === 'cancelled' ? 'red' :
                                                  'orange'
                                                }
                                              >
                                                {getStatusLabel(order.status)}
                                              </Badge>
                                            </Group>
                                            <Text size="xs" c="dimmed">
                                              {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                                                day: '2-digit',
                                                month: 'long',
                                                year: 'numeric',
                                              })}
                                            </Text>
                                            <Text size="sm" fw={500}>{order.total.toFixed(2)}€</Text>
                                          </Stack>
                                        </Group>
                                      </Card>
                                    ));
                                  })()}
                                </>
                              )}
                            </Stack>
                          </Paper>
                        )}

                        {/* Auto-scroll anchor */}
                        <div ref={chatEndRef} />

                        {/* Formulaire de contact */}
                        {showContactForm && (
                          <>
                            <Divider label="Formulaire de contact" labelPosition="center" />
                            <Alert color="blue" variant="light">
                              <Text size="sm">
                                Notre équipe vous répondra dans les 24 heures par email.
                              </Text>
                            </Alert>

                            <form onSubmit={form.onSubmit(handleSubmit)}>
                              <Stack gap="md">
                                <TextInput
                                  label="Votre nom"
                                  placeholder="Jean Dupont"
                                  required
                                  {...form.getInputProps('name')}
                                />

                                <TextInput
                                  label="Votre email"
                                  placeholder="jean@exemple.fr"
                                  type="email"
                                  required
                                  {...form.getInputProps('email')}
                                />

                                <TextInput
                                  label="Numéro de commande (optionnel)"
                                  placeholder="Ex: ABC123"
                                  {...form.getInputProps('orderId')}
                                />

                                <TextInput
                                  label="Sujet"
                                  placeholder="Résumé de votre demande"
                                  required
                                  {...form.getInputProps('subject')}
                                />

                                <Textarea
                                  label="Votre message"
                                  placeholder="Décrivez votre problème ou votre question en détail..."
                                  required
                                  minRows={5}
                                  {...form.getInputProps('message')}
                                />

                                <Group justify="flex-end">
                                  <Button
                                    variant="subtle"
                                    onClick={() => {
                                      setShowContactForm(false);
                                      setChatHistory(chatHistory.slice(0, -1));
                                    }}
                                    disabled={submitting}
                                  >
                                    Annuler
                                  </Button>
                                  <Button
                                    type="submit"
                                    leftSection={<IconMail size={18} />}
                                    loading={submitting}
                                    disabled={submitting}
                                  >
                                    Envoyer ma demande
                                  </Button>
                                </Group>
                              </Stack>
                            </form>
                          </>
                        )}
                      </Stack>
                    </Paper>
                  </Stack>
                )}
              </Transition>
            )}

            {/* Étape 4 : Liste des tickets */}
            {step === 'tickets' && (
              <Transition mounted transition="fade" duration={300}>
                {(styles) => (
                  <Stack gap="md" style={styles}>
                    <Button
                      variant="subtle"
                      leftSection={<IconArrowLeft size={18} />}
                      onClick={() => setStep('welcome')}
                      style={{ width: 'fit-content' }}
                    >
                      Retour
                    </Button>

                    <Group justify="space-between" align="center">
                      <Title order={3}>Mes demandes de support</Title>
                      {userTickets.length > 0 && (
                        <Text size="sm" c="dimmed">
                          {userTickets.length} demande{userTickets.length > 1 ? 's' : ''}
                        </Text>
                      )}
                    </Group>

                    {loadingTickets ? (
                      <Center py="xl">
                        <Loader size="lg" />
                      </Center>
                    ) : userTickets.length === 0 ? (
                      <Paper p="xl" radius="md" withBorder>
                        <Stack gap="md" align="center">
                          <ThemeIcon size={60} radius="md" variant="light" color="gray">
                            <IconAlertCircle size={30} />
                          </ThemeIcon>
                          <div style={{ textAlign: 'center' }}>
                            <Text fw={600} size="lg">
                              Aucune demande
                            </Text>
                            <Text c="dimmed" mt="xs">
                              Vous n'avez pas encore contacté le support
                            </Text>
                          </div>
                          <Button onClick={() => setStep('category')}>
                            Créer une demande
                          </Button>
                        </Stack>
                      </Paper>
                    ) : (
                      <Stack gap="md">
                        {userTickets.map((ticket) => (
                          <Card
                            key={ticket.id}
                            padding="lg"
                            radius="md"
                            withBorder
                            style={{
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              borderColor: ticket.unreadByUser ? 'var(--mantine-color-red-4)' : undefined,
                              borderWidth: ticket.unreadByUser ? 2 : 1,
                            }}
                            onClick={() => viewTicketDetails(ticket)}
                          >
                            <Stack gap="sm">
                              <Group justify="space-between" align="flex-start">
                                <div style={{ flex: 1 }}>
                                  <Group gap="xs" mb="xs">
                                    <Text fw={700} size="lg">
                                      {ticket.subject}
                                    </Text>
                                    {ticket.unreadByUser && (
                                      <Badge size="sm" variant="filled" color="red">
                                        Nouvelle réponse
                                      </Badge>
                                    )}
                                  </Group>
                                  <Group gap="xs">
                                    <Badge size="sm" variant="light">
                                      {getCategoryLabel(ticket.category)}
                                    </Badge>
                                    <Badge size="sm" color={getTicketStatusColor(ticket.status)}>
                                      {getTicketStatusLabel(ticket.status)}
                                    </Badge>
                                  </Group>
                                </div>
                              </Group>

                              <Text size="sm" c="dimmed" lineClamp={2}>
                                {ticket.message}
                              </Text>

                              <Group gap="md" mt="xs">
                                <Group gap={4}>
                                  <IconClock size={14} />
                                  <Text size="xs" c="dimmed">
                                    {new Date(ticket.createdAt).toLocaleDateString('fr-FR', {
                                      day: '2-digit',
                                      month: 'long',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </Text>
                                </Group>
                                {ticket.adminResponse && (
                                  <Group gap={4}>
                                    <IconCheck size={14} color="green" />
                                    <Text size="xs" c="green">
                                      Réponse disponible
                                    </Text>
                                  </Group>
                                )}
                              </Group>
                            </Stack>
                          </Card>
                        ))}
                      </Stack>
                    )}
                  </Stack>
                )}
              </Transition>
            )}

            {/* Étape 5 : Détails du ticket */}
            {step === 'ticketDetail' && selectedTicket && (
              <Transition mounted transition="fade" duration={300}>
                {(styles) => (
                  <Stack gap="md" style={styles}>
                    <Button
                      variant="subtle"
                      leftSection={<IconArrowLeft size={18} />}
                      onClick={() => {
                        setStep('tickets');
                        setSelectedTicket(null);
                      }}
                      style={{ width: 'fit-content' }}
                    >
                      Retour à mes demandes
                    </Button>

                    <Paper p="xl" radius="md" withBorder>
                      <Stack gap="lg">
                        {/* En-tête du ticket */}
                        <div>
                          <Group justify="space-between" mb="md">
                            <Title order={3}>{selectedTicket.subject}</Title>
                            <Badge size="lg" color={getTicketStatusColor(selectedTicket.status)}>
                              {getTicketStatusLabel(selectedTicket.status)}
                            </Badge>
                          </Group>

                          <Group gap="xs" mb="md">
                            <Badge size="sm" variant="light">
                              {getCategoryLabel(selectedTicket.category)}
                            </Badge>
                            <Text size="sm" c="dimmed">
                              Ticket #{selectedTicket.id}
                            </Text>
                            {selectedTicket.orderId && (
                              <Text size="sm" c="dimmed">
                                • Commande #{selectedTicket.orderId}
                              </Text>
                            )}
                          </Group>

                          <Text size="xs" c="dimmed">
                            Créé le {new Date(selectedTicket.createdAt).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Text>
                        </div>

                        <Divider />

                        {/* Message initial */}
                        <div>
                          <Text fw={600} mb="sm">
                            Votre message
                          </Text>
                          <Paper p="md" radius="md" style={{ background: '#f8f9fa' }}>
                            <Text style={{ whiteSpace: 'pre-wrap' }}>
                              {selectedTicket.message}
                            </Text>
                          </Paper>
                        </div>

                        {/* Historique de conversation */}
                        {selectedTicket.messages && selectedTicket.messages.length > 0 && (
                          <>
                            <Divider />
                            <div>
                              <Text fw={600} mb="sm">
                                Conversation
                              </Text>
                              <Stack gap="sm">
                                {selectedTicket.messages.map((msg) => (
                                  <Paper
                                    key={msg.id}
                                    p="md"
                                    radius="md"
                                    style={{
                                      background: msg.from === 'admin' ? '#e7f5ff' : '#f8f9fa',
                                      borderLeft: `4px solid ${msg.from === 'admin' ? 'var(--mantine-color-blue-5)' : 'var(--mantine-color-gray-5)'}`,
                                    }}
                                  >
                                    <Group justify="space-between" mb="xs">
                                      <Badge color={msg.from === 'admin' ? 'blue' : 'gray'} size="sm">
                                        {msg.from === 'admin' ? 'Notre équipe' : 'Vous'}
                                      </Badge>
                                      <Text size="xs" c="dimmed">
                                        {new Date(msg.createdAt).toLocaleString('fr-FR', {
                                          day: '2-digit',
                                          month: 'short',
                                          year: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        })}
                                      </Text>
                                    </Group>
                                    <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                                      {msg.content}
                                    </Text>
                                    {msg.attachments && msg.attachments.length > 0 && (
                                      <Stack gap="xs" mt="sm">
                                        <Text size="xs" fw={500} c="dimmed">
                                          Pièces jointes:
                                        </Text>
                                        {msg.attachments.map((att, idx) => (
                                          <Group key={idx} gap="xs">
                                            <IconPaperclip size={14} />
                                            <Text
                                              size="xs"
                                              c="blue"
                                              component="a"
                                              href={att.url}
                                              target="_blank"
                                              style={{ textDecoration: 'none' }}
                                            >
                                              {att.name} ({(att.size / 1024).toFixed(1)} KB)
                                            </Text>
                                          </Group>
                                        ))}
                                      </Stack>
                                    )}
                                  </Paper>
                                ))}
                              </Stack>
                            </div>
                          </>
                        )}

                        {/* Réponse admin (legacy - si adminResponse existe mais pas de messages) */}
                        {selectedTicket.adminResponse && (!selectedTicket.messages || selectedTicket.messages.length === 0) && (
                          <>
                            <Divider />
                            <div>
                              <Group gap="xs" mb="sm">
                                <IconCheck size={18} color="green" />
                                <Text fw={600} c="green">
                                  Réponse de notre équipe
                                </Text>
                              </Group>
                              <Paper p="md" radius="md" style={{ background: '#e7f5ff' }}>
                                <Text style={{ whiteSpace: 'pre-wrap' }}>
                                  {selectedTicket.adminResponse}
                                </Text>
                              </Paper>
                              <Text size="xs" c="dimmed" mt="xs">
                                Répondu le {new Date(selectedTicket.updatedAt).toLocaleDateString('fr-FR', {
                                  day: '2-digit',
                                  month: 'long',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </Text>
                            </div>
                          </>
                        )}

                        {/* Formulaire de réponse */}
                        {selectedTicket.awaitingUserResponse && (
                          <>
                            <Divider />
                            <div>
                              <Text fw={600} mb="sm">
                                Répondre à notre équipe
                              </Text>
                              <Alert color="blue" variant="light" mb="md">
                                <Text size="sm">
                                  Notre équipe attend votre réponse. Vous pouvez ajouter des pièces jointes si nécessaire.
                                </Text>
                              </Alert>

                              <Stack gap="md">
                                <Textarea
                                  placeholder="Écrivez votre réponse..."
                                  value={replyMessage}
                                  onChange={(e) => setReplyMessage(e.currentTarget.value)}
                                  minRows={4}
                                  disabled={sendingReply}
                                />

                                <FileInput
                                  placeholder="Ajouter des fichiers (max 10MB chacun)"
                                  leftSection={<IconUpload size={16} />}
                                  value={replyFiles.length > 0 ? replyFiles[0] : null}
                                  onChange={(file) => {
                                    if (file) {
                                      setReplyFiles([...replyFiles, file]);
                                    }
                                  }}
                                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
                                  disabled={sendingReply}
                                  clearable
                                />

                                {replyFiles.length > 0 && (
                                  <Stack gap="xs">
                                    <Text size="sm" fw={500}>
                                      Fichiers sélectionnés:
                                    </Text>
                                    {replyFiles.map((file, idx) => (
                                      <Paper key={idx} p="xs" withBorder>
                                        <Group justify="space-between">
                                          <Group gap="xs">
                                            <IconPaperclip size={16} />
                                            <div>
                                              <Text size="sm">{file.name}</Text>
                                              <Text size="xs" c="dimmed">
                                                {(file.size / 1024).toFixed(1)} KB
                                              </Text>
                                            </div>
                                          </Group>
                                          <ActionIcon
                                            color="red"
                                            variant="subtle"
                                            onClick={() => {
                                              setReplyFiles(replyFiles.filter((_, i) => i !== idx));
                                            }}
                                            disabled={sendingReply}
                                          >
                                            <IconX size={16} />
                                          </ActionIcon>
                                        </Group>
                                        {uploadProgress[file.name] !== undefined && (
                                          <Progress
                                            value={uploadProgress[file.name]}
                                            size="sm"
                                            mt="xs"
                                          />
                                        )}
                                      </Paper>
                                    ))}
                                  </Stack>
                                )}

                                <Group justify="flex-end">
                                  <Button
                                    onClick={handleSendReply}
                                    leftSection={<IconMail size={18} />}
                                    loading={sendingReply}
                                    disabled={!replyMessage.trim() || sendingReply}
                                  >
                                    Envoyer ma réponse
                                  </Button>
                                </Group>
                              </Stack>
                            </div>
                          </>
                        )}

                        {/* Message si pas encore de réponse */}
                        {!selectedTicket.adminResponse && (!selectedTicket.messages || selectedTicket.messages.length === 0) && (
                          <Alert color="blue" variant="light">
                            <Text size="sm">
                              Notre équipe traite votre demande. Vous recevrez une réponse par email dès que possible (sous 24h maximum).
                            </Text>
                          </Alert>
                        )}
                      </Stack>
                    </Paper>
                  </Stack>
                )}
              </Transition>
            )}
          </Stack>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}

export default function SupportPage() {
  return (
    <Suspense fallback={
      <AppShell header={{ height: 52 }} padding={0}>
        <Header />
        <AppShell.Main style={{ paddingTop: '52px' }}>
          <Center style={{ minHeight: '80vh' }}>
            <Loader size="lg" />
          </Center>
          <Footer />
        </AppShell.Main>
      </AppShell>
    }>
      <SupportPageContent />
    </Suspense>
  );
}
