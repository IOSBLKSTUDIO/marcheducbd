'use client';

import {
  Container,
  Title,
  Text,
  AppShell,
  Stack,
  Paper,
  Divider,
  List,
} from '@mantine/core';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function CGVPage() {
  return (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
        <Container size="lg" py={60}>
          <Paper p="xl" radius="md" withBorder>
            <Stack gap="xl">
              <div>
                <Title order={1} mb="md">
                  Conditions Générales de Vente
                </Title>
                <Text c="dimmed" size="sm">
                  Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}
                </Text>
              </div>

              <Divider />

              <section>
                <Title order={2} mb="md">
                  1. Informations légales
                </Title>
                <Text mb="md">
                  <strong>Raison sociale :</strong> Marché du CBD
                </Text>
                <Text mb="md">
                  <strong>Forme juridique :</strong> Entreprise Individuelle (EI)
                </Text>
                <Text mb="md">
                  <strong>Siège social :</strong> 31000 TOULOUSE
                </Text>
                <Text mb="md">
                  <strong>SIREN :</strong> 793 586 470
                </Text>
                <Text mb="md">
                  <strong>SIRET :</strong> 793 586 470 00023
                </Text>
                <Text mb="md">
                  <strong>TVA intracommunautaire :</strong> FR55793586470
                </Text>
                <Text mb="md">
                  <strong>Code NAF :</strong> 5829C
                </Text>
                <Text mb="md">
                  <strong>RCS :</strong> Non immatriculé (Entreprise Individuelle)
                </Text>
                <Text mb="md">
                  <strong>Email :</strong> contact@marcheducbd.fr
                </Text>
                <Text>
                  <strong>Directeur de publication :</strong> Le gérant de l'entreprise
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  2. Objet
                </Title>
                <Text>
                  Les présentes Conditions Générales de Vente (CGV) régissent les ventes de
                  produits à base de CBD effectuées par Marché du CBD sur le site internet
                  marcheducbd.fr. Toute commande implique l'acceptation sans réserve des
                  présentes CGV.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  3. Produits
                </Title>
                <Text mb="md">
                  Tous nos produits sont conformes à la législation française en vigueur :
                </Text>
                <List spacing="sm">
                  <List.Item>Taux de THC inférieur à 0,3%</List.Item>
                  <List.Item>Produits testés en laboratoire indépendant</List.Item>
                  <List.Item>Cultivés en Europe sans pesticides</List.Item>
                  <List.Item>Certificats d'analyse disponibles sur demande</List.Item>
                </List>
              </section>

              <section>
                <Title order={2} mb="md">
                  4. Prix
                </Title>
                <Text mb="sm">
                  Les prix sont indiqués en euros TTC. Ils tiennent compte de la TVA
                  applicable au jour de la commande.
                </Text>
                <Text mb="sm">
                  Les frais de livraison sont calculés en fonction du montant de la commande
                  et du niveau de fidélité :
                </Text>
                <List spacing="sm">
                  <List.Item>Frais standard : 5,90€</List.Item>
                  <List.Item>Gratuit dès 50€ (niveau Nouveau/Bronze)</List.Item>
                  <List.Item>Gratuit dès 40€ (niveau Argent)</List.Item>
                  <List.Item>Gratuit dès 30€ (niveau Or)</List.Item>
                  <List.Item>Toujours gratuit (niveau Platine)</List.Item>
                </List>
              </section>

              <section>
                <Title order={2} mb="md">
                  5. Disponibilité et commande
                </Title>
                <Text mb="md">
                  <strong>Disponibilité :</strong> Les produits sont proposés dans la limite
                  des stocks disponibles. En cas de rupture de stock après validation de votre
                  commande, vous serez informé par email et pourrez choisir un remboursement
                  ou un avoir.
                </Text>
                <Text mb="sm">
                  La validation de votre commande vaut acceptation des prix et descriptions
                  des produits disponibles à la vente. Toute commande passe par les étapes
                  suivantes :
                </Text>
                <List type="ordered" spacing="sm">
                  <List.Item>Sélection des produits et ajout au panier</List.Item>
                  <List.Item>Validation du panier</List.Item>
                  <List.Item>Renseignement des informations de livraison</List.Item>
                  <List.Item>Choix du mode de paiement et validation</List.Item>
                  <List.Item>Confirmation de commande par email</List.Item>
                </List>
              </section>

              <section>
                <Title order={2} mb="md">
                  6. Paiement
                </Title>
                <Text mb="md">
                  Le paiement s'effectue en ligne de manière sécurisée. Nous acceptons :
                </Text>
                <List spacing="sm">
                  <List.Item>Cartes bancaires (Visa, Mastercard, American Express)</List.Item>
                  <List.Item>PayPal</List.Item>
                  <List.Item>Virement bancaire</List.Item>
                </List>
                <Text mt="md">
                  Le paiement est intégralement réalisé lors de la commande. Nous ne
                  conservons aucune donnée bancaire.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  7. Livraison
                </Title>
                <Text mb="md">
                  <strong>Zone de livraison :</strong> France métropolitaine uniquement. Nous
                  ne livrons pas en DOM-TOM ni à l'international pour le moment.
                </Text>
                <Text mb="md">
                  <strong>Délais :</strong> Les commandes sont expédiées sous 24-48h ouvrées.
                  Les délais de livraison sont de 2-3 jours ouvrés en France métropolitaine.
                </Text>
                <Text mb="md">
                  <strong>Emballage :</strong> L'emballage est neutre et discret, sans mention
                  du contenu. Un numéro de suivi vous est communiqué par email dès l'expédition.
                </Text>
                <Text>
                  En cas de non-réception dans les délais annoncés ou de colis endommagé,
                  contactez notre service client dans les 48h suivant la livraison prévue.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  8. Droit de rétractation
                </Title>
                <Text mb="md">
                  Conformément au Code de la consommation, vous disposez d'un délai de 14
                  jours à compter de la réception de votre commande pour exercer votre droit
                  de rétractation.
                </Text>
                <Text mb="md">
                  Les produits doivent être retournés dans leur emballage d'origine, non
                  ouverts et en parfait état de revente. Les frais de retour sont à votre
                  charge, sauf en cas de produit défectueux.
                </Text>
                <Text>
                  Le remboursement sera effectué dans les 14 jours suivant la réception du
                  retour.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  9. Garanties
                </Title>
                <Text mb="md">
                  Tous nos produits bénéficient de la garantie légale de conformité (articles
                  L.217-4 et suivants du Code de la consommation) et de la garantie contre
                  les vices cachés (articles 1641 et suivants du Code civil).
                </Text>
                <Text>
                  En cas de produit défectueux, contactez notre service client avec photos à
                  l'appui. Le produit sera remplacé ou remboursé.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  10. Programme de fidélité
                </Title>
                <Text mb="md">
                  Notre programme de fidélité vous permet de cumuler des points à chaque
                  achat :
                </Text>
                <List spacing="sm">
                  <List.Item>1€ dépensé = 1 point (+ bonus selon le niveau)</List.Item>
                  <List.Item>100 points = 10€ de réduction</List.Item>
                  <List.Item>5 niveaux : Nouveau, Bronze, Argent, Or, Platine</List.Item>
                  <List.Item>Avantages exclusifs à chaque niveau</List.Item>
                </List>
                <Text mt="md">
                  Les points sont valables 1 an à compter de leur attribution.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  11. Restrictions d'âge et usage
                </Title>
                <Text mb="md">
                  Nos produits sont réservés aux personnes majeures (18 ans et plus). Une
                  vérification d'âge peut être demandée à la livraison. En cas de refus de
                  présentation d'une pièce d'identité, le colis ne sera pas remis et les
                  frais de retour seront à votre charge.
                </Text>
                <Text mb="md">
                  <strong>Usage et responsabilité :</strong> Les produits CBD ne sont pas des
                  médicaments et ne peuvent se substituer à un traitement médical. Ils sont
                  vendus à des fins de bien-être uniquement.
                </Text>
                <Text>
                  Nous déclinons toute responsabilité en cas de mésusage, d'effets indésirables
                  ou d'utilisation non conforme à la législation en vigueur. Consultez un
                  professionnel de santé avant utilisation si vous êtes enceinte, allaitante ou
                  sous traitement médical.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  12. Propriété intellectuelle
                </Title>
                <Text>
                  Tous les éléments du site (textes, images, logos, vidéos) sont protégés
                  par le droit d'auteur. Toute reproduction, même partielle, est interdite
                  sans autorisation écrite préalable.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  13. Protection des données personnelles
                </Title>
                <Text>
                  Vos données personnelles sont traitées conformément au RGPD. Pour plus
                  d'informations, consultez notre{' '}
                  <Text component="a" href="/politique-confidentialite" c="greenCBD" td="underline">
                    Politique de confidentialité
                  </Text>
                  .
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  14. Erreurs de prix et annulation
                </Title>
                <Text mb="md">
                  <strong>Erreurs manifestes :</strong> En cas d'erreur manifeste sur le prix
                  (exemple : 1€ au lieu de 10€), nous nous réservons le droit d'annuler la
                  commande et de vous en informer. Vous serez remboursé intégralement.
                </Text>
                <Text mb="md">
                  <strong>Annulation par le client :</strong> Vous pouvez annuler votre commande
                  gratuitement tant qu'elle n'a pas été expédiée. Après expédition, seul le droit
                  de rétractation s'applique.
                </Text>
                <Text>
                  <strong>Annulation par le vendeur :</strong> Nous pouvons annuler une commande
                  en cas de rupture de stock définitive, de non-paiement, ou de suspicion de
                  fraude.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  15. Force majeure
                </Title>
                <Text>
                  Nous ne pourrons être tenus responsables en cas de force majeure (catastrophe
                  naturelle, grève, guerre, épidémie, etc.) empêchant l'exécution de nos
                  obligations. Dans ce cas, l'exécution de nos obligations sera suspendue ou
                  la commande annulée avec remboursement.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  16. Archivage et preuve
                </Title>
                <Text>
                  Les registres informatisés conservés dans nos systèmes informatiques sont
                  conservés dans des conditions raisonnables de sécurité et considérés comme
                  preuve des communications, commandes et paiements intervenus entre les parties.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  17. Médiation et réclamations
                </Title>
                <Text mb="md">
                  <strong>Réclamations :</strong> Pour toute réclamation, contactez notre service
                  client à contact@marcheducbd.fr. Nous nous engageons à répondre sous 48h
                  ouvrées.
                </Text>
                <Text mb="md">
                  <strong>Médiateur de la consommation :</strong> Conformément à l'article L.612-1
                  du Code de la consommation, nous proposons un dispositif de médiation de la
                  consommation. L'entité de médiation retenue est :{' '}
                  <strong>CM2C (Centre de Médiation de la Consommation de Conciliateurs de Justice)</strong>
                </Text>
                <Text mb="md">
                  <strong>Adresse :</strong> 14 rue Saint Jean 75017 PARIS
                </Text>
                <Text mb="md">
                  <strong>Site web :</strong>{' '}
                  <Text component="a" href="https://www.cm2c.net" target="_blank" rel="noopener noreferrer" c="greenCBD" td="underline">
                    www.cm2c.net
                  </Text>
                </Text>
                <Text mb="md">
                  <em>
                    Note : Pour être totalement conforme, vous devez vous inscrire gratuitement sur le site CM2C
                    et obtenir votre numéro d'adhérent. Cela prend environ 5 minutes.
                  </em>
                </Text>
                <Text>
                  En cas de litige, une solution amiable sera recherchée avant toute action
                  judiciaire. À défaut, les tribunaux français seront seuls compétents.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  18. Modification des CGV
                </Title>
                <Text>
                  Nous nous réservons le droit de modifier les présentes CGV à tout moment.
                  Les CGV applicables sont celles en vigueur à la date de la commande.
                </Text>
              </section>

              <Divider />

              <Text size="sm" c="dimmed" ta="center">
                Pour toute question concernant nos CGV, contactez-nous via le chatbot ou par
                email.
              </Text>
            </Stack>
          </Paper>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
