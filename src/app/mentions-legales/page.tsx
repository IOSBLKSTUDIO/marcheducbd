'use client';

import {
  Container,
  Title,
  Text,
  AppShell,
  Stack,
  Paper,
  Divider,
} from '@mantine/core';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function MentionsLegalesPage() {
  return (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
        <Container size="lg" py={60}>
          <Paper p="xl" radius="md" withBorder>
            <Stack gap="xl">
              <div>
                <Title order={1} mb="md">
                  Mentions Légales
                </Title>
                <Text c="dimmed" size="sm">
                  Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}
                </Text>
              </div>

              <Divider />

              <section>
                <Title order={2} mb="md">
                  1. Éditeur du site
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
                  <strong>Code NAF :</strong> 5829C
                </Text>
                <Text mb="sm">
                  <strong>RCS :</strong> Non immatriculé (Entreprise Individuelle)
                </Text>
                <Text mb="sm">
                  <strong>Email :</strong> contact@marcheducbd.fr
                </Text>
                <Text>
                  <strong>Directeur de publication :</strong> Le gérant de l'entreprise
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  2. Hébergeur
                </Title>
                <Text mb="sm">
                  <strong>Nom :</strong> Vercel Inc.
                </Text>
                <Text mb="sm">
                  <strong>Siège social :</strong> 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis
                </Text>
                <Text>
                  <strong>Site web :</strong>{' '}
                  <Text component="a" href="https://vercel.com" target="_blank" c="greenCBD" td="underline">
                    https://vercel.com
                  </Text>
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  3. Propriété intellectuelle
                </Title>
                <Text mb="md">
                  L'ensemble du contenu de ce site (textes, images, vidéos, logos,
                  graphismes, animations) est la propriété exclusive de Marché du CBD ou de
                  ses partenaires.
                </Text>
                <Text mb="md">
                  Toute reproduction, distribution, modification, adaptation, retransmission
                  ou publication de ces différents éléments est strictement interdite sans
                  l'accord écrit préalable de Marché du CBD.
                </Text>
                <Text>
                  Les marques et logos présents sur le site sont déposés et protégés par le
                  Code de la propriété intellectuelle.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  4. Protection des données personnelles
                </Title>
                <Text mb="md">
                  Conformément au Règlement Général sur la Protection des Données (RGPD) et à
                  la loi Informatique et Libertés, vous disposez d'un droit d'accès, de
                  rectification, de suppression et d'opposition aux données personnelles vous
                  concernant.
                </Text>
                <Text mb="md">
                  Les données collectées sur ce site sont destinées uniquement à l'usage de
                  Marché du CBD et ne seront en aucun cas cédées ou vendues à des tiers.
                </Text>
                <Text>
                  Pour exercer vos droits, contactez-nous à :{' '}
                  <Text component="span" c="greenCBD">
                    contact@marcheducbd.fr
                  </Text>
                </Text>
                <Text mt="md">
                  Pour plus d'informations, consultez notre{' '}
                  <Text component="a" href="/politique-confidentialite" c="greenCBD" td="underline">
                    Politique de confidentialité
                  </Text>
                  .
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  5. Cookies
                </Title>
                <Text mb="md">
                  Ce site utilise des cookies pour améliorer l'expérience utilisateur, réaliser
                  des statistiques de visite et vous proposer des contenus adaptés.
                </Text>
                <Text mb="md">
                  Vous pouvez à tout moment désactiver les cookies dans les paramètres de votre
                  navigateur. Cependant, cela peut affecter votre expérience de navigation.
                </Text>
                <Text>
                  Les cookies utilisés :
                </Text>
                <Text component="ul" pl="md" mt="sm">
                  <li>Cookies techniques (essentiels au fonctionnement)</li>
                  <li>Cookies de préférence (mémorisation de vos choix)</li>
                  <li>Cookies de session (panier, authentification)</li>
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  6. Responsabilité
                </Title>
                <Text mb="md">
                  Marché du CBD s'efforce d'assurer l'exactitude et la mise à jour des
                  informations diffusées sur ce site, mais ne peut garantir l'exactitude,
                  la précision ou l'exhaustivité des informations mises à disposition.
                </Text>
                <Text mb="md">
                  Marché du CBD ne saurait être tenu responsable :
                </Text>
                <Text component="ul" pl="md">
                  <li>Des erreurs ou omissions dans le contenu du site</li>
                  <li>Des dommages directs ou indirects résultant de l'utilisation du site</li>
                  <li>Des interruptions temporaires ou définitives du service</li>
                  <li>De l'utilisation frauduleuse du site par des tiers</li>
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  7. Liens hypertextes
                </Title>
                <Text mb="md">
                  Ce site peut contenir des liens vers d'autres sites internet. Marché du CBD
                  n'exerce aucun contrôle sur ces sites et décline toute responsabilité quant
                  à leur contenu.
                </Text>
                <Text>
                  La création de liens hypertextes vers ce site est soumise à l'accord
                  préalable de Marché du CBD.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  8. Droit applicable et juridiction
                </Title>
                <Text>
                  Les présentes mentions légales sont régies par le droit français. En cas de
                  litige, et après échec de toute tentative de recherche d'une solution amiable,
                  les tribunaux français seront seuls compétents.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  9. Conformité légale - Produits CBD
                </Title>
                <Text mb="md">
                  Tous les produits commercialisés sur ce site respectent la législation
                  française en vigueur concernant le cannabidiol (CBD) :
                </Text>
                <Text component="ul" pl="md" mb="md">
                  <li>Taux de THC (tétrahydrocannabinol) strictement inférieur à 0,3%</li>
                  <li>Variétés de chanvre autorisées par la réglementation européenne</li>
                  <li>Analyses en laboratoire certifié pour chaque lot</li>
                  <li>Certificats d'analyse disponibles sur demande</li>
                </Text>
                <Text>
                  Nos produits ne sont pas destinés à diagnostiquer, traiter, guérir ou
                  prévenir une quelconque maladie. Ils ne doivent pas être considérés comme
                  des médicaments.
                </Text>
              </section>

              <section>
                <Title order={2} mb="md">
                  10. Médiation
                </Title>
                <Text mb="md">
                  Conformément à l'article L.612-1 du Code de la consommation, nous proposons
                  un dispositif de médiation de la consommation. Le médiateur pourra être saisi
                  pour tout litige de consommation dont le règlement n'aurait pas abouti.
                </Text>
                <Text mb="sm">
                  <strong>Médiateur :</strong> CM2C (Centre de Médiation de la Consommation de Conciliateurs de Justice)
                </Text>
                <Text mb="sm">
                  <strong>Adresse :</strong> 14 rue Saint Jean 75017 PARIS
                </Text>
                <Text>
                  <strong>Site web :</strong>{' '}
                  <Text component="a" href="https://www.cm2c.net" target="_blank" rel="noopener noreferrer" c="greenCBD" td="underline">
                    www.cm2c.net
                  </Text>
                </Text>
              </section>

              <Divider />

              <Text size="sm" c="dimmed" ta="center">
                Pour toute question concernant ces mentions légales, contactez-nous via le
                chatbot ou par email.
              </Text>
            </Stack>
          </Paper>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
