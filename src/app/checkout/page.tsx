'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  AppShell,
  Stack,
  Group,
  Card,
  TextInput,
  Grid,
  Divider,
  Checkbox,
  PasswordInput,
  Alert,
  Radio,
  Paper,
  Select,
  Badge,
  ActionIcon,
  Loader,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  IconArrowLeft,
  IconCheck,
  IconInfoCircle,
  IconTestPipe,
  IconTruck,
  IconMapPin,
  IconRocket,
  IconTicket,
  IconX,
  IconDiscount,
} from '@tabler/icons-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useCart } from '@/lib/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { createOrder } from '@/lib/services/orders.service';
import { addLoyaltyPoints, calculatePointsWithBonus, initializeLoyalty } from '@/lib/services/loyalty.service';
import { getUserProfile } from '@/lib/services/users.service';
import { sendOrderConfirmationEmail } from '@/lib/services/email.service';
import {
  calculateShippingRates,
  type ShippingRate,
} from '@/lib/services/shipping.service';
import {
  validateCoupon,
  applyCoupon,
  type CouponValidationResult,
} from '@/lib/services/coupons.service';
import { DeliveryMethod, Order } from '@/types';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCart();
  const { user, signUp, userProfile, isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [createAccount, setCreateAccount] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('home');
  const [selectedRelayPoint, setSelectedRelayPoint] = useState<string>('');

  // Shipping states
  const [loadingShipping, setLoadingShipping] = useState(false);
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [selectedShipping, setSelectedShipping] = useState<ShippingRate | null>(null);

  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationResult | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const form = useForm({
    initialValues: {
      name: '',
      email: '',
      password: '',
      phone: '',
      street: '',
      city: '',
      postalCode: '',
      country: 'France',
      relayPointName: '',
    },
    validate: {
      name: (value) => (value.length < 2 ? 'Nom trop court' : null),
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Email invalide'),
      password: (value, values) => {
        if (createAccount && value.length < 6) {
          return 'Le mot de passe doit contenir au moins 6 caractères';
        }
        return null;
      },
      phone: (value) => (value.length < 10 ? 'Numéro de téléphone invalide' : null),
      street: (value) => (value.length < 5 ? 'Adresse trop courte' : null),
      city: (value) => (value.length < 2 ? 'Ville requise' : null),
      postalCode: (value) => (/^\d{5}$/.test(value) ? null : 'Code postal invalide'),
      country: (value) => (value.length < 2 ? 'Pays requis' : null),
    },
  });

  // Load shipping rates when country changes
  useEffect(() => {
    loadShippingRates();
  }, [form.values.country, total]);

  const loadShippingRates = async () => {
    if (!form.values.country) return;

    try {
      setLoadingShipping(true);
      // Calculer le poids total du panier (exemple: 0.1kg par produit)
      const totalWeight = items.reduce((sum, item) => sum + item.quantity * 0.1, 0);

      const rates = await calculateShippingRates(form.values.country, total, totalWeight);
      setShippingRates(rates);

      // Sélectionner automatiquement la première méthode si aucune n'est sélectionnée
      if (rates.length > 0 && !selectedShipping) {
        setSelectedShipping(rates[0]);
      }
    } catch (error) {
      console.error('Error loading shipping rates:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les méthodes de livraison',
        color: 'red',
      });
    } finally {
      setLoadingShipping(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      notifications.show({
        title: 'Code manquant',
        message: 'Veuillez entrer un code promo',
        color: 'orange',
      });
      return;
    }

    try {
      setValidatingCoupon(true);

      // Vérifier si c'est la première commande (si l'utilisateur existe)
      const isFirstOrder = !user; // Simplifié: pas d'historique si pas connecté

      // Préparer les items du panier avec catégories
      const cartItems = items.map((item) => ({
        productId: item.product.id,
        category: item.product.category,
        quantity: item.quantity,
        price: item.product.price,
      }));

      const validation = await validateCoupon(
        couponCode,
        user?.uid || 'guest',
        total,
        cartItems,
        isFirstOrder
      );

      if (validation.valid) {
        setAppliedCoupon(validation);
        notifications.show({
          title: 'Code promo appliqué !',
          message: validation.message,
          color: 'green',
          icon: <IconCheck size={18} />,
        });
      } else {
        setAppliedCoupon(null);
        notifications.show({
          title: 'Code promo invalide',
          message: validation.message,
          color: 'red',
        });
      }
    } catch (error: any) {
      console.error('Error validating coupon:', error);
      setAppliedCoupon(null);
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Erreur lors de la validation du code promo',
        color: 'red',
      });
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    notifications.show({
      title: 'Code promo retiré',
      message: 'Le code promo a été retiré',
      color: 'blue',
    });
  };

  // Fonction pour pré-remplir avec des données de test (admin uniquement)
  const fillTestData = () => {
    const userName =
      userProfile?.firstName && userProfile?.lastName
        ? `${userProfile.firstName} ${userProfile.lastName}`
        : userProfile?.displayName || 'Admin Test';

    form.setValues({
      name: userName,
      email: user?.email || 'admin@test.fr',
      password: '',
      phone: '0612345678',
      street: '123 Rue de la République',
      city: 'Paris',
      postalCode: '75001',
      country: 'France',
      relayPointName: deliveryMethod === 'relay' ? 'Relais Colis Paris Centre' : '',
    });

    notifications.show({
      title: 'Formulaire pré-rempli',
      message: 'Les données de test ont été insérées',
      color: 'blue',
      icon: <IconTestPipe size={18} />,
    });
  };

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);

    try {
      // Créer un compte si demandé et si l'utilisateur n'est pas déjà connecté
      if (createAccount && !user && values.password) {
        try {
          await signUp(values.email, values.password);
        } catch (error) {
          console.error('Error creating account:', error);
          // Continue même si la création de compte échoue
        }
      }

      // Calculer les montants
      const shippingCost = appliedCoupon?.freeShipping ? 0 : selectedShipping?.price || 0;
      const discount = appliedCoupon?.discount || 0;
      const subtotalAfterDiscount = total - discount;
      const finalTotal = subtotalAfterDiscount + shippingCost;

      const shippingAddress: any = {
        street: values.street,
        city: values.city,
        postalCode: values.postalCode,
        country: values.country,
        phone: values.phone,
      };

      // Ajouter les infos du point relais si applicable
      if (deliveryMethod === 'relay' && values.relayPointName) {
        shippingAddress.relayPointName = values.relayPointName;
        shippingAddress.relayPointId = selectedRelayPoint;
      }

      const orderId = await createOrder({
        userId: user?.uid,
        items: items.map((item) => ({
          product: item.product,
          quantity: item.quantity,
        })),
        total: finalTotal,
        status: 'pending',
        customerName: values.name,
        customerEmail: values.email,
        shippingAddress,
        deliveryMethod,
        shippingCost,
        discount,
        couponCode: appliedCoupon?.valid ? couponCode : undefined,
      });

      // Si un coupon a été utilisé, enregistrer son utilisation
      if (appliedCoupon?.valid && couponCode) {
        try {
          // TODO: Récupérer l'ID du coupon depuis le code
          // Pour l'instant on skip car on n'a pas l'ID du coupon facilement accessible
          // await applyCoupon(couponId, user?.uid || 'guest', orderId, discount);
        } catch (error) {
          console.error('Error applying coupon:', error);
        }
      }

      // Envoyer l'email de confirmation
      try {
        const orderForEmail: Order = {
          id: orderId,
          userId: user?.uid,
          items: items.map((item) => ({
            product: item.product,
            quantity: item.quantity,
          })),
          total: finalTotal,
          status: 'pending',
          customerName: values.name,
          customerEmail: values.email,
          shippingAddress,
          deliveryMethod,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        await sendOrderConfirmationEmail(orderForEmail);
      } catch (error) {
        console.error('Error sending confirmation email:', error);
      }

      // Attribuer des points de fidélité si l'utilisateur est connecté
      let pointsEarned = 0;
      if (user?.uid) {
        try {
          const userProfile = await getUserProfile(user.uid);

          if (!userProfile?.loyaltyPoints && userProfile?.loyaltyPoints !== 0) {
            await initializeLoyalty(user.uid);
          }

          const tier = userProfile?.loyaltyTier || 'nouveau';
          pointsEarned = calculatePointsWithBonus(finalTotal, tier);

          await addLoyaltyPoints(
            user.uid,
            pointsEarned,
            orderId,
            `Points gagnés pour la commande n°${orderId.slice(0, 6)}`
          );
        } catch (error) {
          console.error('Error adding loyalty points:', error);
        }
      }

      notifications.show({
        title: isAdmin ? 'Commande de test créée !' : 'Commande confirmée !',
        message: `${isAdmin ? 'Commande de test ' : 'Votre commande '}n°${orderId.slice(
          0,
          6
        )} a été enregistrée. ${createAccount ? 'Votre compte a été créé. ' : ''}${
          pointsEarned > 0 ? `Vous avez gagné ${pointsEarned} points de fidélité ! ` : ''
        }${discount > 0 ? `Vous avez économisé ${discount.toFixed(2)}€ ! ` : ''}${
          isAdmin ? '' : 'Vous allez recevoir un email de confirmation.'
        }`,
        color: isAdmin ? 'orange' : 'green',
        icon: isAdmin ? <IconTestPipe size={18} /> : <IconCheck size={18} />,
        autoClose: 5000,
      });

      clearCart();
      router.push('/');
    } catch (error) {
      console.error('Error creating order:', error);
      notifications.show({
        title: 'Erreur',
        message:
          'Une erreur est survenue lors de la création de votre commande. Veuillez réessayer.',
        color: 'red',
        autoClose: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <AppShell header={{ height: 52 }} padding={0}>
        <Header />
        <AppShell.Main style={{ paddingTop: '52px' }}>
          <Container size="xl" py={80}>
            <Stack align="center" gap="xl">
              <Title order={2}>Votre panier est vide</Title>
              <LoadingButton component={Link} href="/produits" size="lg">
                Découvrir nos produits
              </LoadingButton>
            </Stack>
          </Container>
          <Footer />
        </AppShell.Main>
      </AppShell>
    );
  }

  // Calculer les totaux
  const shippingCost = appliedCoupon?.freeShipping ? 0 : selectedShipping?.price || 0;
  const discount = appliedCoupon?.discount || 0;
  const subtotalAfterDiscount = total - discount;
  const finalTotal = subtotalAfterDiscount + shippingCost;

  // Points relais factices pour la démo
  const relayPoints = [
    { value: 'relay1', label: 'Relais Colis Paris Centre - 123 Rue de Rivoli, 75001 Paris' },
    { value: 'relay2', label: 'Point Relais Montmartre - 45 Rue Lepic, 75018 Paris' },
    { value: 'relay3', label: 'Relais Pickup République - 78 Boulevard Voltaire, 75011 Paris' },
    { value: 'relay4', label: 'Point Relais Marais - 12 Rue des Francs Bourgeois, 75004 Paris' },
  ];

  return (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
        <Container size="xl" py={60}>
          <LoadingButton
            component={Link}
            href="/panier"
            variant="subtle"
            leftSection={<IconArrowLeft size={18} />}
            mb="xl"
          >
            Retour au panier
          </LoadingButton>

          <Title order={1} mb="xl">
            Finaliser ma commande
          </Title>

          {isAdmin && (
            <Alert
              icon={<IconTestPipe />}
              title="Mode Test Admin"
              color="orange"
              mb="xl"
              style={{ border: '2px dashed orange' }}
            >
              <Stack gap="xs">
                <Text size="sm">
                  Vous êtes connecté en tant qu'administrateur. Cette commande sera créée avec tous
                  les processus normaux (création de commande, attribution de points de fidélité,
                  etc.) sans paiement réel.
                </Text>
                <LoadingButton
                  variant="light"
                  color="orange"
                  size="xs"
                  leftSection={<IconTestPipe size={16} />}
                  onClick={fillTestData}
                  style={{ width: 'fit-content' }}
                >
                  Pré-remplir avec des données de test
                </LoadingButton>
              </Stack>
            </Alert>
          )}

          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Grid gutter="xl">
              <Grid.Col span={{ base: 12, md: 8 }}>
                <Stack gap="lg">
                  {!user && (
                    <Alert icon={<IconInfoCircle />} title="Commande rapide" color="blue">
                      Vous pouvez commander sans créer de compte. Cochez la case ci-dessous si vous
                      souhaitez créer un compte pour suivre vos commandes facilement.
                    </Alert>
                  )}

                  <Card padding="lg" withBorder>
                    <Title order={3} mb="md">
                      Informations personnelles
                    </Title>
                    <Stack gap="md">
                      <TextInput
                        label="Nom complet"
                        placeholder="Jean Dupont"
                        required
                        {...form.getInputProps('name')}
                      />
                      <Grid>
                        <Grid.Col span={6}>
                          <TextInput
                            label="Email"
                            placeholder="jean@exemple.fr"
                            required
                            type="email"
                            {...form.getInputProps('email')}
                          />
                        </Grid.Col>
                        <Grid.Col span={6}>
                          <TextInput
                            label="Téléphone"
                            placeholder="0612345678"
                            required
                            {...form.getInputProps('phone')}
                          />
                        </Grid.Col>
                      </Grid>

                      {!user && (
                        <>
                          <Divider />
                          <Checkbox
                            label="Créer un compte pour suivre mes commandes"
                            checked={createAccount}
                            onChange={(e) => setCreateAccount(e.currentTarget.checked)}
                          />

                          {createAccount && (
                            <PasswordInput
                              label="Mot de passe"
                              placeholder="Minimum 6 caractères"
                              required={createAccount}
                              {...form.getInputProps('password')}
                            />
                          )}
                        </>
                      )}
                    </Stack>
                  </Card>

                  <Card padding="lg" withBorder>
                    <Title order={3} mb="md">
                      Adresse de livraison
                    </Title>
                    <Stack gap="md">
                      <TextInput
                        label="Adresse"
                        placeholder="123 Rue de la Paix"
                        required
                        {...form.getInputProps('street')}
                      />
                      <Grid>
                        <Grid.Col span={6}>
                          <TextInput
                            label="Code postal"
                            placeholder="75001"
                            required
                            {...form.getInputProps('postalCode')}
                          />
                        </Grid.Col>
                        <Grid.Col span={6}>
                          <TextInput
                            label="Ville"
                            placeholder="Paris"
                            required
                            {...form.getInputProps('city')}
                          />
                        </Grid.Col>
                      </Grid>
                      <Select
                        label="Pays"
                        data={['France', 'Belgique', 'Suisse', 'Luxembourg']}
                        required
                        {...form.getInputProps('country')}
                      />
                    </Stack>
                  </Card>

                  <Card padding="lg" withBorder>
                    <Title order={3} mb="md">
                      Mode de livraison
                    </Title>

                    {loadingShipping ? (
                      <Group justify="center" p="xl">
                        <Loader size="sm" />
                        <Text size="sm" c="dimmed">
                          Chargement des méthodes de livraison...
                        </Text>
                      </Group>
                    ) : shippingRates.length === 0 ? (
                      <Alert icon={<IconInfoCircle />} color="blue">
                        Aucune méthode de livraison disponible pour votre pays. Veuillez contacter
                        le support.
                      </Alert>
                    ) : (
                      <Stack gap="sm">
                        {shippingRates.map((rate) => (
                          <Paper
                            key={rate.methodId}
                            p="md"
                            withBorder
                            style={{
                              cursor: 'pointer',
                              backgroundColor:
                                selectedShipping?.methodId === rate.methodId
                                  ? 'var(--mantine-color-blue-0)'
                                  : undefined,
                            }}
                            onClick={() => setSelectedShipping(rate)}
                          >
                            <Group justify="space-between">
                              <Group gap="xs">
                                <Radio
                                  checked={selectedShipping?.methodId === rate.methodId}
                                  onChange={() => setSelectedShipping(rate)}
                                />
                                <div>
                                  <Group gap="xs">
                                    <Text fw={500}>{rate.methodName}</Text>
                                    <Badge size="sm" variant="light">
                                      {rate.carrier}
                                    </Badge>
                                  </Group>
                                  <Text size="xs" c="dimmed">
                                    Délai: {rate.estimatedDays.min}-{rate.estimatedDays.max} jours
                                    {rate.trackingAvailable && ' • Suivi disponible'}
                                  </Text>
                                </div>
                              </Group>
                              <Text fw={600}>
                                {rate.price === 0 ? 'Gratuit' : `${rate.price.toFixed(2)} €`}
                              </Text>
                            </Group>
                          </Paper>
                        ))}
                      </Stack>
                    )}
                  </Card>

                  <Card padding="lg" withBorder>
                    <Title order={3} mb="md">
                      Code promo
                    </Title>
                    <Stack gap="md">
                      {appliedCoupon?.valid ? (
                        <Alert
                          icon={<IconCheck />}
                          color="green"
                          variant="light"
                          withCloseButton
                          onClose={handleRemoveCoupon}
                        >
                          <Group justify="space-between">
                            <div>
                              <Text size="sm" fw={600}>
                                Code promo appliqué : {couponCode}
                              </Text>
                              <Text size="xs">{appliedCoupon.message}</Text>
                            </div>
                            {appliedCoupon.discount && appliedCoupon.discount > 0 && (
                              <Badge size="lg" color="green" variant="filled">
                                -{appliedCoupon.discount.toFixed(2)} €
                              </Badge>
                            )}
                            {appliedCoupon.freeShipping && (
                              <Badge size="lg" color="green" variant="filled">
                                Livraison gratuite
                              </Badge>
                            )}
                          </Group>
                        </Alert>
                      ) : (
                        <Group align="flex-end">
                          <TextInput
                            label="Vous avez un code promo ?"
                            placeholder="PROMO2024"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            style={{ flex: 1 }}
                            leftSection={<IconTicket size={16} />}
                          />
                          <LoadingButton
                            onClick={handleApplyCoupon}
                            loading={validatingCoupon}
                            leftSection={<IconDiscount size={16} />}
                          >
                            Appliquer
                          </LoadingButton>
                        </Group>
                      )}
                    </Stack>
                  </Card>
                </Stack>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <Card padding="lg" withBorder pos="sticky" top={60}>
                  <Stack gap="md">
                    <Title order={3}>Récapitulatif</Title>
                    <Divider />

                    <Stack gap="sm">
                      {items.map((item) => (
                        <Group key={item.product.id} justify="space-between">
                          <div style={{ flex: 1 }}>
                            <Text size="sm" lineClamp={1}>
                              {item.product.name}
                            </Text>
                            <Text size="xs" c="dimmed">
                              Qté: {item.quantity}
                            </Text>
                          </div>
                          <Text size="sm" fw={500}>
                            {(item.product.price * item.quantity).toFixed(2)} €
                          </Text>
                        </Group>
                      ))}
                    </Stack>

                    <Divider />

                    <Group justify="space-between">
                      <Text>Sous-total</Text>
                      <Text fw={500}>{total.toFixed(2)} €</Text>
                    </Group>

                    {discount > 0 && (
                      <Group justify="space-between">
                        <Group gap="xs">
                          <IconTicket size={16} color="green" />
                          <Text c="green">Réduction</Text>
                        </Group>
                        <Text fw={500} c="green">
                          -{discount.toFixed(2)} €
                        </Text>
                      </Group>
                    )}

                    <Group justify="space-between">
                      <div>
                        <Text>Livraison</Text>
                        {selectedShipping && (
                          <Text size="xs" c="dimmed">
                            {selectedShipping.methodName}
                          </Text>
                        )}
                      </div>
                      <Text fw={500}>
                        {appliedCoupon?.freeShipping ? (
                          <Text c="green" fw={600}>
                            Gratuite
                          </Text>
                        ) : shippingCost === 0 ? (
                          'Gratuite'
                        ) : (
                          `${shippingCost.toFixed(2)} €`
                        )}
                      </Text>
                    </Group>

                    <Divider />

                    <Group justify="space-between">
                      <Text fw={600} size="lg">
                        Total
                      </Text>
                      <Text fw={700} size="xl" c="greenCBD">
                        {finalTotal.toFixed(2)} €
                      </Text>
                    </Group>

                    {discount > 0 && (
                      <Alert icon={<IconDiscount />} color="green" variant="light">
                        <Text size="sm">
                          Vous économisez <strong>{discount.toFixed(2)} €</strong> avec votre code
                          promo !
                        </Text>
                      </Alert>
                    )}

                    <LoadingButton
                      type="submit"
                      size="lg"
                      fullWidth
                      loading={loading}
                      disabled={!selectedShipping}
                      color={isAdmin ? 'orange' : undefined}
                      leftSection={isAdmin ? <IconTestPipe size={20} /> : undefined}
                    >
                      {isAdmin ? 'Créer commande de test' : 'Confirmer la commande'}
                    </LoadingButton>

                    <Text size="xs" c="dimmed" ta="center">
                      En confirmant, vous acceptez nos conditions générales de vente
                    </Text>
                  </Stack>
                </Card>
              </Grid.Col>
            </Grid>
          </form>
        </Container>

        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
