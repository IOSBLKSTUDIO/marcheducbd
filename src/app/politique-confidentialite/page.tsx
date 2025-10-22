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
  Table,
} from '@mantine/core';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function PolitiqueConfidentialitePage() {
  return (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
        <Container size="lg" py={60}>
          <Paper p="xl" radius="md" withBorder>
            <Stack gap="xl">
              <div>
                <Title order={1} mb="md">
                  Politique de Confidentialité
                </Title>
                <Text c="dimmed" size="sm">
                  Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}
                </Text>
              </div>

              <Divider />

              <section>
                <Title order={2} mb="md">
                  1. Introduction
                </Title>
                <Text mb="md">
                  Marché du CBD s'engage à protéger la vie privée de ses utilisateurs et à
                  traiter leurs données personnelles conformément au Règlement Général sur la
                  Protection des Données (RGPD) et à la loi Informatique et Libertés.
                </Text>
                <Text>
                  Cette politique de confidentialité décrit comment nous collectons,
                  utilisons, partageons et protégeons vos données personnelles.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  2. Responsable du traitement
                </Title>
                <Text mb="sm">
                  <strong>Raison sociale :</strong> Marché du CBD
                </Text>
                <Text mb="sm">
                  <strong>Forme juridique :</strong> Entreprise Individuelle (EI)
                </Text>
                <Text mb="sm">
                  <strong>Siège social :</strong> 31000 TOULOUSE
                </Text>
                <Text mb="sm">
                  <strong>SIREN :</strong> 793 586 470
                </Text>
                <Text mb="sm">
                  <strong>SIRET :</strong> 793 586 470 00023
                </Text>
                <Text mb="sm">
                  <strong>TVA intracommunautaire :</strong> FR55793586470
                </Text>
                <Text mb="sm">
                  <strong>Email :</strong> contact@marcheducbd.fr
                </Text>
                <Text>
                  <strong>Note :</strong> En tant qu'Entreprise Individuelle, aucun Délégué à la
                  Protection des Données (DPO) n'est désigné. Pour toute question relative à la
                  protection de vos données, contactez directement le responsable du traitement
                  à l'adresse email ci-dessus.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  3. Données collectées
                </Title>
                <Text mb="md">
                  Nous collectons les données personnelles suivantes :
                </Text>

                <Table mb="md">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Type de donnée</Table.Th>
                      <Table.Th>Finalité</Table.Th>
                      <Table.Th>Base légale</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    <Table.Tr>
                      <Table.Td>Identité (nom, prénom)</Table.Td>
                      <Table.Td>Gestion de compte, livraison</Table.Td>
                      <Table.Td>Exécution du contrat</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Coordonnées (email, téléphone, adresse)</Table.Td>
                      <Table.Td>Communication, livraison</Table.Td>
                      <Table.Td>Exécution du contrat</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Données bancaires</Table.Td>
                      <Table.Td>Paiement</Table.Td>
                      <Table.Td>Exécution du contrat</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Historique d'achats</Table.Td>
                      <Table.Td>Programme de fidélité</Table.Td>
                      <Table.Td>Intérêt légitime</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Données de navigation</Table.Td>
                      <Table.Td>Amélioration du site</Table.Td>
                      <Table.Td>Consentement</Table.Td>
                    </Table.Tr>
                  </Table.Tbody>
                </Table>

                <Text>
                  <strong>Données automatiquement collectées :</strong> Adresse IP, type de
                  navigateur, pages visitées, durée de visite, provenance.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  4. Finalités du traitement
                </Title>
                <Text mb="md">
                  Vos données personnelles sont collectées et traitées pour les finalités
                  suivantes :
                </Text>
                <List spacing="sm">
                  <List.Item>Gestion de votre compte client</List.Item>
                  <List.Item>Traitement et suivi de vos commandes</List.Item>
                  <List.Item>Livraison des produits</List.Item>
                  <List.Item>Gestion du paiement et facturation</List.Item>
                  <List.Item>Programme de fidélité et attribution de points</List.Item>
                  <List.Item>Service client et assistance</List.Item>
                  <List.Item>Prévention de la fraude</List.Item>
                  <List.Item>Amélioration de nos services</List.Item>
                  <List.Item>Respect de nos obligations légales</List.Item>
                  <List.Item>Communication marketing (avec votre consentement)</List.Item>
                </List>
              </section>

              <section>
                <Title order={2} mb="md">
                  5. Destinataires des données
                </Title>
                <Text mb="md">
                  Vos données peuvent être transmises aux catégories de destinataires
                  suivants :
                </Text>
                <List spacing="sm">
                  <List.Item>
                    <strong>Services internes :</strong> Personnel habilité de Marché du CBD
                  </List.Item>
                  <List.Item>
                    <strong>Prestataires techniques :</strong> Hébergement (Vercel),
                    base de données (Firebase), paiement, email
                  </List.Item>
                  <List.Item>
                    <strong>Transporteurs :</strong> Pour la livraison de vos commandes
                  </List.Item>
                  <List.Item>
                    <strong>Autorités publiques :</strong> Si requis par la loi
                  </List.Item>
                </List>
                <Text mt="md">
                  Vos données ne sont jamais vendues à des tiers à des fins commerciales.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  6. Durée de conservation
                </Title>
                <Text mb="md">
                  Vos données sont conservées pendant les durées suivantes :
                </Text>
                <Table>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Type de donnée</Table.Th>
                      <Table.Th>Durée de conservation</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    <Table.Tr>
                      <Table.Td>Compte client actif</Table.Td>
                      <Table.Td>Durée de la relation commerciale + 3 ans</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Commandes et factures</Table.Td>
                      <Table.Td>10 ans (obligation légale)</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Points de fidélité</Table.Td>
                      <Table.Td>1 an après attribution</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Données bancaires</Table.Td>
                      <Table.Td>Durée de la transaction (non conservées)</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Cookies</Table.Td>
                      <Table.Td>13 mois maximum</Table.Td>
                    </Table.Tr>
                  </Table.Tbody>
                </Table>
              </section>

              <section>
                <Title order={2} mb="md">
                  7. Vos droits
                </Title>
                <Text mb="md">
                  Conformément au RGPD, vous disposez des droits suivants :
                </Text>
                <List spacing="sm">
                  <List.Item>
                    <strong>Droit d'accès :</strong> Obtenir une copie de vos données
                  </List.Item>
                  <List.Item>
                    <strong>Droit de rectification :</strong> Corriger vos données
                    inexactes
                  </List.Item>
                  <List.Item>
                    <strong>Droit à l'effacement :</strong> Demander la suppression de vos
                    données
                  </List.Item>
                  <List.Item>
                    <strong>Droit à la limitation :</strong> Restreindre le traitement de
                    vos données
                  </List.Item>
                  <List.Item>
                    <strong>Droit à la portabilité :</strong> Recevoir vos données dans un
                    format structuré
                  </List.Item>
                  <List.Item>
                    <strong>Droit d'opposition :</strong> S'opposer au traitement de vos
                    données
                  </List.Item>
                  <List.Item>
                    <strong>Droit de retirer votre consentement :</strong> À tout moment
                  </List.Item>
                </List>
                <Text mt="md">
                  Pour exercer vos droits, contactez-nous à :{' '}
                  <Text component="span" c="greenCBD">
                    contact@marcheducbd.fr
                  </Text>
                </Text>
                <Text mt="sm">
                  Vous disposez également du droit d'introduire une réclamation auprès de la
                  CNIL (Commission Nationale de l'Informatique et des Libertés).
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  8. Sécurité des données
                </Title>
                <Text mb="md">
                  Nous mettons en œuvre des mesures techniques et organisationnelles
                  appropriées pour protéger vos données contre :
                </Text>
                <List spacing="sm">
                  <List.Item>L'accès non autorisé</List.Item>
                  <List.Item>La perte accidentelle</List.Item>
                  <List.Item>La destruction</List.Item>
                  <List.Item>L'altération</List.Item>
                  <List.Item>La divulgation non autorisée</List.Item>
                </List>
                <Text mt="md">
                  Mesures de sécurité mises en place :
                </Text>
                <List spacing="sm" mt="sm">
                  <List.Item>Chiffrement SSL/TLS des données en transit</List.Item>
                  <List.Item>Authentification sécurisée (Firebase Auth)</List.Item>
                  <List.Item>Hébergement sécurisé certifié</List.Item>
                  <List.Item>Contrôle d'accès strict aux données</List.Item>
                  <List.Item>Sauvegardes régulières</List.Item>
                </List>
              </section>

              <section>
                <Title order={2} mb="md">
                  9. Cookies et technologies similaires
                </Title>
                <Text mb="md">
                  Nous utilisons des cookies pour améliorer votre expérience de navigation.
                  Vous êtes informé de l'utilisation des cookies lors de votre première visite
                  et pouvez les gérer via votre navigateur.
                </Text>
                <Text mb="md">
                  <strong>Types de cookies utilisés :</strong>
                </Text>
                <List spacing="sm">
                  <List.Item>
                    <strong>Cookies essentiels :</strong> Nécessaires au fonctionnement du
                    site (panier, authentification)
                  </List.Item>
                  <List.Item>
                    <strong>Cookies de préférence :</strong> Mémorisation de vos choix
                  </List.Item>
                  <List.Item>
                    <strong>Cookies de performance :</strong> Analyse de l'utilisation du
                    site (anonymisés)
                  </List.Item>
                </List>
              </section>

              <section>
                <Title order={2} mb="md">
                  10. Transferts de données hors UE
                </Title>
                <Text mb="md">
                  Certains de nos prestataires (Firebase, Vercel) peuvent être situés hors de
                  l'Union Européenne. Dans ce cas, nous nous assurons que :
                </Text>
                <List spacing="sm">
                  <List.Item>
                    Le pays bénéficie d'une décision d'adéquation de la Commission
                    européenne, ou
                  </List.Item>
                  <List.Item>
                    Des garanties appropriées sont mises en place (clauses contractuelles
                    types)
                  </List.Item>
                </List>
              </section>

              <section>
                <Title order={2} mb="md">
                  11. Mineurs
                </Title>
                <Text>
                  Nos produits étant réservés aux personnes majeures, nous ne collectons pas
                  sciemment de données personnelles concernant des mineurs. Si vous êtes mineur,
                  n'utilisez pas ce site.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  12. Modifications
                </Title>
                <Text>
                  Nous nous réservons le droit de modifier cette politique de confidentialité à
                  tout moment. Toute modification sera publiée sur cette page avec une nouvelle
                  date de mise à jour. Nous vous encourageons à consulter régulièrement cette
                  page.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  13. Contact
                </Title>
                <Text>
                  Pour toute question concernant cette politique de confidentialité ou le
                  traitement de vos données personnelles, contactez-nous :
                </Text>
                <Text mt="md" pl="md">
                  <strong>Par email :</strong>{' '}
                  <Text component="span" c="greenCBD">
                    contact@marcheducbd.fr
                  </Text>
                </Text>
                <Text pl="md">
                  <strong>Via le chatbot :</strong> Disponible sur toutes les pages du site
                </Text>
              </section>

              <Divider />

              <Text size="sm" c="dimmed" ta="center">
                En utilisant notre site, vous acceptez la collecte et l'utilisation de vos
                données personnelles conformément à cette politique de confidentialité.
              </Text>
            </Stack>
          </Paper>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
