'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Paper,
  Tabs,
  Stack,
  TextInput,
  Textarea,
  NumberInput,
  Switch,
  Group,
  Text,
  Alert,
  Grid,
  Select,
  PasswordInput,
  TagsInput,
  Divider,
} from '@mantine/core';
import {
  IconSettings,
  IconCurrencyEuro,
  IconMail,
  IconCreditCard,
  IconShieldCheck,
  IconGift,
  IconBrandFacebook,
  IconFileText,
  IconSeo,
  IconAlertTriangle,
  IconPackage,
  IconAlertCircle,
  IconCheck,
} from '@tabler/icons-react';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { AdminLayout } from '@/components/AdminLayout';
import { LoadingButton } from '@/components/LoadingButton';
import { useAuth } from '@/lib/AuthContext';
import {
  getSettings,
  updateSettings,
  initializeDefaultSettings,
  validateSettings,
  type ShopSettings,
} from '@/lib/services/settings.service';

export default function ParametresPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [settings, setSettings] = useState<ShopSettings | null>(null);

  const form = useForm<ShopSettings>({
    initialValues: {
      shopName: '',
      shopDescription: '',
      shopEmail: '',
      shopPhone: '',
      shopAddress: {
        street: '',
        city: '',
        postalCode: '',
        country: 'France',
      },
      taxSettings: {
        enabled: true,
        defaultRate: 20,
        displayPricesWithTax: true,
      },
      currency: {
        code: 'EUR',
        symbol: '€',
        position: 'after',
        decimalSeparator: ',',
        thousandSeparator: ' ',
      },
      emailNotifications: {
        orderConfirmation: true,
        orderStatusUpdate: true,
        lowStockAlert: true,
        adminEmail: '',
        fromEmail: '',
        fromName: '',
      },
      payment: {
        stripePublicKey: '',
        stripeSecretKey: '',
        paymentMethods: {
          card: true,
          sepa: false,
          ideal: false,
        },
        testMode: true,
      },
      ageVerification: {
        enabled: true,
        minimumAge: 18,
        mode: 'modal',
        message: 'Vous devez avoir au moins 18 ans pour accéder à ce site.',
      },
      loyaltyProgram: {
        enabled: true,
        pointsPerEuro: 1,
        euroPerPoint: 0.01,
        welcomeBonus: 50,
        birthdayBonus: 100,
      },
      socialMedia: {},
      legal: {
        siret: '',
        tva: '',
        companyName: '',
        legalRepresentative: '',
      },
      seo: {
        metaTitle: '',
        metaDescription: '',
        metaKeywords: [],
      },
      maintenance: {
        enabled: false,
        message: '',
        allowedIPs: [],
      },
      stock: {
        trackInventory: true,
        allowBackorders: false,
        lowStockThreshold: 5,
        showStockQuantity: true,
      },
    },
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await getSettings();
      if (data) {
        setSettings(data);
        form.setValues(data);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les paramètres',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInitialize = async () => {
    try {
      setInitializing(true);
      await initializeDefaultSettings();
      await loadSettings();
      notifications.show({
        title: 'Succès',
        message: 'Configuration par défaut initialisée',
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message,
        color: 'red',
      });
    } finally {
      setInitializing(false);
    }
  };

  const handleSubmit = async (values: ShopSettings) => {
    try {
      setSaving(true);

      // Valider les paramètres
      const validation = validateSettings(values);
      if (!validation.valid) {
        notifications.show({
          title: 'Erreur de validation',
          message: validation.errors.join('\n'),
          color: 'red',
        });
        return;
      }

      await updateSettings(values, user?.uid);
      await loadSettings();

      notifications.show({
        title: 'Succès',
        message: 'Paramètres enregistrés',
        color: 'green',
        icon: <IconCheck size={20} />,
      });
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message,
        color: 'red',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <Container size="xl" py="xl">
          <Paper p="xl" withBorder>
            <Text ta="center" c="dimmed">
              Chargement des paramètres...
            </Text>
          </Paper>
        </Container>
      </AdminLayout>
    );
  }

  if (!settings) {
    return (
      <AdminLayout>
        <Container size="xl" py="xl">
          <Stack gap="xl">
            <Title order={1}>Paramètres</Title>
            <Alert
              icon={<IconAlertCircle size={20} />}
              title="Configuration non initialisée"
              color="blue"
            >
              <Stack gap="sm">
                <Text size="sm">
                  Les paramètres de la boutique n'ont pas encore été configurés. Cliquez sur le
                  bouton ci-dessous pour initialiser une configuration par défaut.
                </Text>
                <LoadingButton
                  onClick={handleInitialize}
                  loading={initializing}
                  leftSection={<IconSettings size={16} />}
                >
                  Initialiser la configuration
                </LoadingButton>
              </Stack>
            </Alert>
          </Stack>
        </Container>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Container size="xl" py="xl">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="xl">
            <Group justify="space-between">
              <div>
                <Title order={1}>Paramètres</Title>
                <Text c="dimmed" size="sm">
                  Configuration générale de la boutique
                </Text>
              </div>
              <LoadingButton type="submit" loading={saving} leftSection={<IconCheck size={20} />}>
                Enregistrer
              </LoadingButton>
            </Group>

            <Tabs defaultValue="general">
              <Tabs.List>
                <Tabs.Tab value="general" leftSection={<IconSettings size={18} />}>
                  Général
                </Tabs.Tab>
                <Tabs.Tab value="tax" leftSection={<IconCurrencyEuro size={18} />}>
                  TVA & Devise
                </Tabs.Tab>
                <Tabs.Tab value="email" leftSection={<IconMail size={18} />}>
                  Email
                </Tabs.Tab>
                <Tabs.Tab value="payment" leftSection={<IconCreditCard size={18} />}>
                  Paiement
                </Tabs.Tab>
                <Tabs.Tab value="age" leftSection={<IconShieldCheck size={18} />}>
                  Vérification d'âge
                </Tabs.Tab>
                <Tabs.Tab value="loyalty" leftSection={<IconGift size={18} />}>
                  Fidélité
                </Tabs.Tab>
                <Tabs.Tab value="social" leftSection={<IconBrandFacebook size={18} />}>
                  Réseaux sociaux
                </Tabs.Tab>
                <Tabs.Tab value="legal" leftSection={<IconFileText size={18} />}>
                  Légal
                </Tabs.Tab>
                <Tabs.Tab value="seo" leftSection={<IconSeo size={18} />}>
                  SEO
                </Tabs.Tab>
                <Tabs.Tab value="maintenance" leftSection={<IconAlertTriangle size={18} />}>
                  Maintenance
                </Tabs.Tab>
                <Tabs.Tab value="stock" leftSection={<IconPackage size={18} />}>
                  Stock
                </Tabs.Tab>
              </Tabs.List>

              {/* GÉNÉRAL */}
              <Tabs.Panel value="general" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Informations générales</Title>
                    <TextInput
                      label="Nom de la boutique"
                      placeholder="Marché du CBD"
                      required
                      {...form.getInputProps('shopName')}
                    />
                    <Textarea
                      label="Description"
                      placeholder="Votre boutique en ligne de produits CBD..."
                      minRows={3}
                      {...form.getInputProps('shopDescription')}
                    />
                    <Grid>
                      <Grid.Col span={6}>
                        <TextInput
                          label="Email"
                          type="email"
                          placeholder="contact@marcheducbd.fr"
                          required
                          {...form.getInputProps('shopEmail')}
                        />
                      </Grid.Col>
                      <Grid.Col span={6}>
                        <TextInput
                          label="Téléphone"
                          placeholder="+33 1 23 45 67 89"
                          {...form.getInputProps('shopPhone')}
                        />
                      </Grid.Col>
                    </Grid>

                    <Divider label="Adresse" labelPosition="left" />

                    <TextInput
                      label="Rue"
                      placeholder="123 Rue de la CBD"
                      {...form.getInputProps('shopAddress.street')}
                    />
                    <Grid>
                      <Grid.Col span={6}>
                        <TextInput
                          label="Ville"
                          placeholder="Paris"
                          {...form.getInputProps('shopAddress.city')}
                        />
                      </Grid.Col>
                      <Grid.Col span={6}>
                        <TextInput
                          label="Code postal"
                          placeholder="75001"
                          {...form.getInputProps('shopAddress.postalCode')}
                        />
                      </Grid.Col>
                    </Grid>
                    <TextInput
                      label="Pays"
                      placeholder="France"
                      {...form.getInputProps('shopAddress.country')}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>

              {/* TVA & DEVISE */}
              <Tabs.Panel value="tax" pt="xl">
                <Stack gap="xl">
                  <Paper p="xl" withBorder>
                    <Stack gap="md">
                      <Title order={3}>Taxe (TVA)</Title>
                      <Switch
                        label="Activer la TVA"
                        {...form.getInputProps('taxSettings.enabled', { type: 'checkbox' })}
                      />
                      <NumberInput
                        label="Taux de TVA par défaut"
                        placeholder="20"
                        min={0}
                        max={100}
                        suffix=" %"
                        {...form.getInputProps('taxSettings.defaultRate')}
                      />
                      <Switch
                        label="Afficher les prix TTC (sinon HT)"
                        {...form.getInputProps('taxSettings.displayPricesWithTax', {
                          type: 'checkbox',
                        })}
                      />
                    </Stack>
                  </Paper>

                  <Paper p="xl" withBorder>
                    <Stack gap="md">
                      <Title order={3}>Devise</Title>
                      <Grid>
                        <Grid.Col span={4}>
                          <TextInput
                            label="Code"
                            placeholder="EUR"
                            {...form.getInputProps('currency.code')}
                          />
                        </Grid.Col>
                        <Grid.Col span={4}>
                          <TextInput
                            label="Symbole"
                            placeholder="€"
                            {...form.getInputProps('currency.symbol')}
                          />
                        </Grid.Col>
                        <Grid.Col span={4}>
                          <Select
                            label="Position"
                            data={[
                              { value: 'before', label: 'Avant (€100)' },
                              { value: 'after', label: 'Après (100€)' },
                            ]}
                            {...form.getInputProps('currency.position')}
                          />
                        </Grid.Col>
                      </Grid>
                      <Grid>
                        <Grid.Col span={6}>
                          <TextInput
                            label="Séparateur décimal"
                            placeholder=","
                            {...form.getInputProps('currency.decimalSeparator')}
                          />
                        </Grid.Col>
                        <Grid.Col span={6}>
                          <TextInput
                            label="Séparateur milliers"
                            placeholder=" "
                            {...form.getInputProps('currency.thousandSeparator')}
                          />
                        </Grid.Col>
                      </Grid>
                    </Stack>
                  </Paper>
                </Stack>
              </Tabs.Panel>

              {/* EMAIL */}
              <Tabs.Panel value="email" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Notifications email</Title>
                    <Switch
                      label="Email de confirmation de commande"
                      {...form.getInputProps('emailNotifications.orderConfirmation', {
                        type: 'checkbox',
                      })}
                    />
                    <Switch
                      label="Email de mise à jour du statut"
                      {...form.getInputProps('emailNotifications.orderStatusUpdate', {
                        type: 'checkbox',
                      })}
                    />
                    <Switch
                      label="Alerte de stock faible"
                      {...form.getInputProps('emailNotifications.lowStockAlert', {
                        type: 'checkbox',
                      })}
                    />

                    <Divider my="md" />

                    <TextInput
                      label="Email administrateur"
                      type="email"
                      placeholder="admin@marcheducbd.fr"
                      description="Recevra les notifications importantes"
                      {...form.getInputProps('emailNotifications.adminEmail')}
                    />
                    <TextInput
                      label="Email expéditeur"
                      type="email"
                      placeholder="noreply@marcheducbd.fr"
                      description="Email utilisé pour envoyer les emails"
                      {...form.getInputProps('emailNotifications.fromEmail')}
                    />
                    <TextInput
                      label="Nom expéditeur"
                      placeholder="Marché du CBD"
                      description="Nom affiché dans les emails"
                      {...form.getInputProps('emailNotifications.fromName')}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>

              {/* PAIEMENT */}
              <Tabs.Panel value="payment" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Stripe</Title>
                    <Alert icon={<IconAlertCircle size={20} />} color="blue" variant="light">
                      <Text size="sm">
                        Configurez vos clés API Stripe pour accepter les paiements en ligne.
                        Obtenez vos clés sur{' '}
                        <a
                          href="https://dashboard.stripe.com/apikeys"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          votre tableau de bord Stripe
                        </a>
                        .
                      </Text>
                    </Alert>

                    <PasswordInput
                      label="Clé publique Stripe"
                      placeholder="pk_test_..."
                      description="Clé publique (commence par pk_)"
                      {...form.getInputProps('payment.stripePublicKey')}
                    />
                    <PasswordInput
                      label="Clé secrète Stripe"
                      placeholder="sk_test_..."
                      description="Clé secrète (commence par sk_)"
                      {...form.getInputProps('payment.stripeSecretKey')}
                    />

                    <Divider my="md" />

                    <Title order={4}>Méthodes de paiement</Title>
                    <Switch
                      label="Carte bancaire"
                      {...form.getInputProps('payment.paymentMethods.card', {
                        type: 'checkbox',
                      })}
                    />
                    <Switch
                      label="SEPA (Prélèvement)"
                      {...form.getInputProps('payment.paymentMethods.sepa', {
                        type: 'checkbox',
                      })}
                    />
                    <Switch
                      label="iDEAL (Pays-Bas)"
                      {...form.getInputProps('payment.paymentMethods.ideal', {
                        type: 'checkbox',
                      })}
                    />

                    <Divider my="md" />

                    <Switch
                      label="Mode test"
                      description="Les paiements ne seront pas réels"
                      {...form.getInputProps('payment.testMode', { type: 'checkbox' })}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>

              {/* VÉRIFICATION D'ÂGE */}
              <Tabs.Panel value="age" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Vérification d'âge</Title>
                    <Switch
                      label="Activer la vérification d'âge"
                      {...form.getInputProps('ageVerification.enabled', { type: 'checkbox' })}
                    />
                    <NumberInput
                      label="Âge minimum"
                      placeholder="18"
                      min={0}
                      max={99}
                      {...form.getInputProps('ageVerification.minimumAge')}
                    />
                    <Select
                      label="Mode d'affichage"
                      data={[
                        { value: 'modal', label: 'Modal popup' },
                        { value: 'page', label: 'Page dédiée' },
                      ]}
                      {...form.getInputProps('ageVerification.mode')}
                    />
                    <Textarea
                      label="Message"
                      placeholder="Vous devez avoir au moins 18 ans..."
                      minRows={3}
                      {...form.getInputProps('ageVerification.message')}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>

              {/* FIDÉLITÉ */}
              <Tabs.Panel value="loyalty" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Programme de fidélité</Title>
                    <Switch
                      label="Activer le programme de fidélité"
                      {...form.getInputProps('loyaltyProgram.enabled', { type: 'checkbox' })}
                    />
                    <NumberInput
                      label="Points gagnés par euro dépensé"
                      placeholder="1"
                      min={0}
                      decimalScale={2}
                      {...form.getInputProps('loyaltyProgram.pointsPerEuro')}
                    />
                    <NumberInput
                      label="Valeur en euros d'un point"
                      placeholder="0.01"
                      min={0}
                      decimalScale={2}
                      suffix=" €"
                      {...form.getInputProps('loyaltyProgram.euroPerPoint')}
                    />
                    <NumberInput
                      label="Bonus de bienvenue (points)"
                      placeholder="50"
                      min={0}
                      description="Points offerts à l'inscription"
                      {...form.getInputProps('loyaltyProgram.welcomeBonus')}
                    />
                    <NumberInput
                      label="Bonus anniversaire (points)"
                      placeholder="100"
                      min={0}
                      description="Points offerts le jour de l'anniversaire"
                      {...form.getInputProps('loyaltyProgram.birthdayBonus')}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>

              {/* RÉSEAUX SOCIAUX */}
              <Tabs.Panel value="social" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Réseaux sociaux</Title>
                    <TextInput
                      label="Facebook"
                      placeholder="https://facebook.com/marcheducbd"
                      {...form.getInputProps('socialMedia.facebook')}
                    />
                    <TextInput
                      label="Instagram"
                      placeholder="https://instagram.com/marcheducbd"
                      {...form.getInputProps('socialMedia.instagram')}
                    />
                    <TextInput
                      label="Twitter"
                      placeholder="https://twitter.com/marcheducbd"
                      {...form.getInputProps('socialMedia.twitter')}
                    />
                    <TextInput
                      label="YouTube"
                      placeholder="https://youtube.com/@marcheducbd"
                      {...form.getInputProps('socialMedia.youtube')}
                    />
                    <TextInput
                      label="TikTok"
                      placeholder="https://tiktok.com/@marcheducbd"
                      {...form.getInputProps('socialMedia.tiktok')}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>

              {/* LÉGAL */}
              <Tabs.Panel value="legal" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Informations légales</Title>
                    <TextInput
                      label="SIRET"
                      placeholder="123 456 789 00012"
                      {...form.getInputProps('legal.siret')}
                    />
                    <TextInput
                      label="Numéro de TVA intracommunautaire"
                      placeholder="FR12345678901"
                      {...form.getInputProps('legal.tva')}
                    />
                    <TextInput
                      label="Raison sociale"
                      placeholder="Marché du CBD SARL"
                      {...form.getInputProps('legal.companyName')}
                    />
                    <TextInput
                      label="Représentant légal"
                      placeholder="Jean Dupont"
                      {...form.getInputProps('legal.legalRepresentative')}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>

              {/* SEO */}
              <Tabs.Panel value="seo" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Référencement (SEO)</Title>
                    <TextInput
                      label="Titre de la page (meta title)"
                      placeholder="Marché du CBD - Produits CBD de qualité"
                      {...form.getInputProps('seo.metaTitle')}
                    />
                    <Textarea
                      label="Description (meta description)"
                      placeholder="Découvrez notre sélection..."
                      minRows={3}
                      {...form.getInputProps('seo.metaDescription')}
                    />
                    <TagsInput
                      label="Mots-clés (meta keywords)"
                      placeholder="CBD, fleurs, huiles..."
                      {...form.getInputProps('seo.metaKeywords')}
                    />

                    <Divider my="md" />

                    <TextInput
                      label="Google Analytics ID"
                      placeholder="G-XXXXXXXXXX"
                      description="ID de suivi Google Analytics"
                      {...form.getInputProps('seo.googleAnalyticsId')}
                    />
                    <TextInput
                      label="Facebook Pixel ID"
                      placeholder="123456789012345"
                      description="ID du pixel Facebook"
                      {...form.getInputProps('seo.facebookPixelId')}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>

              {/* MAINTENANCE */}
              <Tabs.Panel value="maintenance" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Mode maintenance</Title>
                    <Alert
                      icon={<IconAlertTriangle size={20} />}
                      color="orange"
                      variant="light"
                    >
                      <Text size="sm">
                        En activant le mode maintenance, le site sera inaccessible pour tous les
                        visiteurs sauf les IPs autorisées.
                      </Text>
                    </Alert>

                    <Switch
                      label="Activer le mode maintenance"
                      color="orange"
                      {...form.getInputProps('maintenance.enabled', { type: 'checkbox' })}
                    />
                    <Textarea
                      label="Message de maintenance"
                      placeholder="Le site est actuellement en maintenance..."
                      minRows={3}
                      {...form.getInputProps('maintenance.message')}
                    />
                    <TagsInput
                      label="IPs autorisées"
                      placeholder="192.168.1.1"
                      description="Adresses IP qui peuvent accéder au site en mode maintenance"
                      {...form.getInputProps('maintenance.allowedIPs')}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>

              {/* STOCK */}
              <Tabs.Panel value="stock" pt="xl">
                <Paper p="xl" withBorder>
                  <Stack gap="md">
                    <Title order={3}>Gestion du stock</Title>
                    <Switch
                      label="Activer le suivi des stocks"
                      description="Décrémenter automatiquement le stock lors des commandes"
                      {...form.getInputProps('stock.trackInventory', { type: 'checkbox' })}
                    />
                    <Switch
                      label="Autoriser les précommandes"
                      description="Permettre de commander même si le stock est à 0"
                      {...form.getInputProps('stock.allowBackorders', { type: 'checkbox' })}
                    />
                    <NumberInput
                      label="Seuil de stock faible"
                      placeholder="5"
                      min={0}
                      description="Déclencher une alerte quand le stock descend en dessous"
                      {...form.getInputProps('stock.lowStockThreshold')}
                    />
                    <Switch
                      label="Afficher le stock aux clients"
                      description="Montrer la quantité restante sur les fiches produits"
                      {...form.getInputProps('stock.showStockQuantity', { type: 'checkbox' })}
                    />
                  </Stack>
                </Paper>
              </Tabs.Panel>
            </Tabs>

            <Group justify="flex-end">
              <LoadingButton type="submit" loading={saving} size="lg">
                Enregistrer tous les paramètres
              </LoadingButton>
            </Group>
          </Stack>
        </form>
      </Container>
    </AdminLayout>
  );
}
