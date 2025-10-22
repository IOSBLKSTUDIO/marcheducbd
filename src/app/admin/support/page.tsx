'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Card,
  Table,
  Badge,
  Button,
  Group,
  Text,
  Modal,
  TextInput,
  Textarea,
  Select,
  Stack,
  Grid,
  Paper,
  ActionIcon,
  Tooltip,
  Box,
  Divider,
  Timeline,
  Alert,
  Checkbox,
} from '@mantine/core';
import {
  IconEye,
  IconCheck,
  IconClock,
  IconAlertCircle,
  IconSearch,
  IconFilter,
  IconMail,
  IconUser,
  IconCategory,
  IconMessage,
  IconCalendar,
  IconCircleCheck,
  IconX,
  IconRefresh,
} from '@tabler/icons-react';
import { RequireAuth } from '@/components/RequireAuth';
import {
  getAllTickets,
  updateTicketStatus,
  updateTicket,
  getTicketsStats,
  markTicketAsReadByAdmin,
  setAwaitingUserResponse,
  addMessageToTicket,
} from '@/lib/services/support.service';
import type { SupportTicket, SupportTicketStatus, SupportTicketCategory } from '@/types';
import { notifications } from '@mantine/notifications';

function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [modalOpened, setModalOpened] = useState(false);
  const [adminResponse, setAdminResponse] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [awaitingResponse, setAwaitingResponse] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<SupportTicketStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<SupportTicketCategory | 'all'>('all');
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  });

  useEffect(() => {
    loadTickets();
    loadStats();
  }, []);

  useEffect(() => {
    filterTickets();
  }, [tickets, searchQuery, statusFilter, categoryFilter]);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await getAllTickets();
      setTickets(data);
    } catch (error) {
      console.error('Error loading tickets:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les tickets',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await getTicketsStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const filterTickets = () => {
    let filtered = [...tickets];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (ticket) =>
          ticket.customerName.toLowerCase().includes(query) ||
          ticket.customerEmail.toLowerCase().includes(query) ||
          ticket.subject.toLowerCase().includes(query) ||
          ticket.id.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((ticket) => ticket.status === statusFilter);
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((ticket) => ticket.category === categoryFilter);
    }

    setFilteredTickets(filtered);
  };

  const openTicketDetails = async (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    setAdminResponse(ticket.adminResponse || '');
    setAdminNotes(ticket.adminNotes || '');
    setAwaitingResponse(ticket.awaitingUserResponse || false);
    setNewMessage('');
    setModalOpened(true);

    // Marquer le ticket comme lu par l'admin
    if (ticket.unreadByAdmin) {
      try {
        await markTicketAsReadByAdmin(ticket.id);
        // Recharger les tickets pour mettre à jour le compteur
        await loadTickets();
      } catch (error) {
        console.error('Error marking ticket as read:', error);
      }
    }
  };

  const handleUpdateStatus = async (ticketId: string, newStatus: SupportTicketStatus) => {
    try {
      await updateTicketStatus(ticketId, newStatus, adminResponse || undefined);
      notifications.show({
        title: 'Statut mis à jour',
        message: 'Le statut du ticket a été modifié',
        color: 'green',
      });
      await loadTickets();
      await loadStats();
      setModalOpened(false);
    } catch (error) {
      console.error('Error updating status:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de mettre à jour le statut',
        color: 'red',
      });
    }
  };

  const handleSaveResponse = async () => {
    if (!selectedTicket) return;

    try {
      await updateTicket(selectedTicket.id, {
        adminResponse,
        adminNotes,
      });
      notifications.show({
        title: 'Réponse enregistrée',
        message: 'Votre réponse a été sauvegardée',
        color: 'green',
      });
      await loadTickets();
    } catch (error) {
      console.error('Error saving response:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de sauvegarder la réponse',
        color: 'red',
      });
    }
  };

  const handleToggleAwaitingResponse = async () => {
    if (!selectedTicket) return;

    try {
      const newValue = !awaitingResponse;
      await setAwaitingUserResponse(selectedTicket.id, newValue);
      setAwaitingResponse(newValue);

      notifications.show({
        title: 'Statut mis à jour',
        message: newValue
          ? 'Le client peut maintenant répondre à ce ticket'
          : 'Réponse utilisateur désactivée',
        color: 'green',
      });

      await loadTickets();
    } catch (error) {
      console.error('Error toggling awaiting response:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de mettre à jour le statut',
        color: 'red',
      });
    }
  };

  const handleSendMessage = async () => {
    if (!selectedTicket || !newMessage.trim()) return;

    setSendingMessage(true);
    try {
      await addMessageToTicket(selectedTicket.id, newMessage, 'admin');

      notifications.show({
        title: 'Message envoyé',
        message: 'Votre message a été envoyé au client',
        color: 'green',
      });

      setNewMessage('');
      await loadTickets();
    } catch (error) {
      console.error('Error sending message:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible d\'envoyer le message',
        color: 'red',
      });
    } finally {
      setSendingMessage(false);
    }
  };

  const getStatusBadge = (status: SupportTicketStatus) => {
    const config = {
      new: { color: 'blue', label: 'Nouveau', icon: IconAlertCircle },
      in_progress: { color: 'yellow', label: 'En cours', icon: IconClock },
      resolved: { color: 'green', label: 'Résolu', icon: IconCheck },
      closed: { color: 'gray', label: 'Fermé', icon: IconX },
    };

    const { color, label, icon: Icon } = config[status];
    return (
      <Badge color={color} variant="light" leftSection={<Icon size={14} />}>
        {label}
      </Badge>
    );
  };

  const getCategoryLabel = (category: SupportTicketCategory) => {
    const labels: Record<SupportTicketCategory, string> = {
      order: 'Commande',
      delivery: 'Livraison',
      product: 'Produit',
      payment: 'Paiement',
      account: 'Compte',
      other: 'Autre',
    };
    return labels[category];
  };

  const getPriorityBadge = (priority: SupportTicket['priority']) => {
    const config = {
      low: { color: 'gray', label: 'Basse' },
      normal: { color: 'blue', label: 'Normale' },
      high: { color: 'orange', label: 'Haute' },
      urgent: { color: 'red', label: 'Urgente' },
    };
    const { color, label } = config[priority];
    return (
      <Badge color={color} size="sm">
        {label}
      </Badge>
    );
  };

  return (
    <RequireAuth requireAdmin>
      <Container size="xl" py="xl">
        <Stack gap="lg">
          {/* Header */}
          <Group justify="space-between">
            <Title order={1}>Support Client</Title>
            <Button
              leftSection={<IconRefresh size={16} />}
              onClick={() => {
                loadTickets();
                loadStats();
              }}
              variant="light"
            >
              Actualiser
            </Button>
          </Group>

          {/* Statistics Cards */}
          <Grid>
            <Grid.Col span={{ base: 12, xs: 6, sm: 3 }}>
              <Paper p="md" withBorder>
                <Group justify="space-between">
                  <div>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                      Nouveaux
                    </Text>
                    <Text size="xl" fw={700}>
                      {stats.new}
                    </Text>
                  </div>
                  <IconAlertCircle size={32} color="var(--mantine-color-blue-6)" />
                </Group>
              </Paper>
            </Grid.Col>

            <Grid.Col span={{ base: 12, xs: 6, sm: 3 }}>
              <Paper p="md" withBorder>
                <Group justify="space-between">
                  <div>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                      En cours
                    </Text>
                    <Text size="xl" fw={700}>
                      {stats.inProgress}
                    </Text>
                  </div>
                  <IconClock size={32} color="var(--mantine-color-yellow-6)" />
                </Group>
              </Paper>
            </Grid.Col>

            <Grid.Col span={{ base: 12, xs: 6, sm: 3 }}>
              <Paper p="md" withBorder>
                <Group justify="space-between">
                  <div>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                      Résolus
                    </Text>
                    <Text size="xl" fw={700}>
                      {stats.resolved}
                    </Text>
                  </div>
                  <IconCircleCheck size={32} color="var(--mantine-color-green-6)" />
                </Group>
              </Paper>
            </Grid.Col>

            <Grid.Col span={{ base: 12, xs: 6, sm: 3 }}>
              <Paper p="md" withBorder>
                <Group justify="space-between">
                  <div>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                      Total
                    </Text>
                    <Text size="xl" fw={700}>
                      {stats.total}
                    </Text>
                  </div>
                  <IconMessage size={32} color="var(--mantine-color-gray-6)" />
                </Group>
              </Paper>
            </Grid.Col>
          </Grid>

          {/* Filters */}
          <Card withBorder>
            <Grid>
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <TextInput
                  placeholder="Rechercher par nom, email, sujet..."
                  leftSection={<IconSearch size={16} />}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.currentTarget.value)}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <Select
                  placeholder="Filtrer par statut"
                  leftSection={<IconFilter size={16} />}
                  data={[
                    { value: 'all', label: 'Tous les statuts' },
                    { value: 'new', label: 'Nouveaux' },
                    { value: 'in_progress', label: 'En cours' },
                    { value: 'resolved', label: 'Résolus' },
                    { value: 'closed', label: 'Fermés' },
                  ]}
                  value={statusFilter}
                  onChange={(value) => setStatusFilter(value as SupportTicketStatus | 'all')}
                  clearable
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <Select
                  placeholder="Filtrer par catégorie"
                  leftSection={<IconCategory size={16} />}
                  data={[
                    { value: 'all', label: 'Toutes les catégories' },
                    { value: 'order', label: 'Commande' },
                    { value: 'delivery', label: 'Livraison' },
                    { value: 'product', label: 'Produit' },
                    { value: 'payment', label: 'Paiement' },
                    { value: 'account', label: 'Compte' },
                    { value: 'other', label: 'Autre' },
                  ]}
                  value={categoryFilter}
                  onChange={(value) => setCategoryFilter(value as SupportTicketCategory | 'all')}
                  clearable
                />
              </Grid.Col>
            </Grid>
          </Card>

          {/* Tickets Table */}
          <Card withBorder>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>ID</Table.Th>
                  <Table.Th>Client</Table.Th>
                  <Table.Th>Catégorie</Table.Th>
                  <Table.Th>Sujet</Table.Th>
                  <Table.Th>Priorité</Table.Th>
                  <Table.Th>Statut</Table.Th>
                  <Table.Th>Date</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {loading ? (
                  <Table.Tr>
                    <Table.Td colSpan={8}>
                      <Text ta="center" py="xl">
                        Chargement...
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                ) : filteredTickets.length === 0 ? (
                  <Table.Tr>
                    <Table.Td colSpan={8}>
                      <Text ta="center" py="xl" c="dimmed">
                        Aucun ticket trouvé
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                ) : (
                  filteredTickets.map((ticket) => (
                    <Table.Tr
                      key={ticket.id}
                      style={{
                        backgroundColor: ticket.unreadByAdmin ? 'var(--mantine-color-red-0)' : undefined,
                      }}
                    >
                      <Table.Td>
                        <Group gap="xs">
                          <Text size="xs" ff="monospace">
                            {ticket.id.slice(0, 8)}
                          </Text>
                          {ticket.unreadByAdmin && (
                            <Badge size="xs" variant="filled" color="red">
                              Nouveau
                            </Badge>
                          )}
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        <div>
                          <Text size="sm" fw={500}>
                            {ticket.customerName}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {ticket.customerEmail}
                          </Text>
                        </div>
                      </Table.Td>
                      <Table.Td>
                        <Badge variant="light">{getCategoryLabel(ticket.category)}</Badge>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <Text size="sm" lineClamp={1} style={{ flex: 1 }}>
                            {ticket.subject}
                          </Text>
                          {ticket.unreadByAdmin && ticket.messages && ticket.messages.length > 0 && (
                            <Badge size="sm" variant="filled" color="orange">
                              Réponse client
                            </Badge>
                          )}
                        </Group>
                      </Table.Td>
                      <Table.Td>{getPriorityBadge(ticket.priority)}</Table.Td>
                      <Table.Td>{getStatusBadge(ticket.status)}</Table.Td>
                      <Table.Td>
                        <Text size="xs">
                          {new Date(ticket.createdAt).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Tooltip label="Voir les détails">
                          <ActionIcon
                            variant="light"
                            color="blue"
                            onClick={() => openTicketDetails(ticket)}
                          >
                            <IconEye size={16} />
                          </ActionIcon>
                        </Tooltip>
                      </Table.Td>
                    </Table.Tr>
                  ))
                )}
              </Table.Tbody>
            </Table>
          </Card>
        </Stack>

        {/* Ticket Details Modal */}
        <Modal
          opened={modalOpened}
          onClose={() => setModalOpened(false)}
          title={
            <Group>
              <Text fw={700}>Détails du ticket</Text>
              {selectedTicket && getStatusBadge(selectedTicket.status)}
            </Group>
          }
          size="lg"
        >
          {selectedTicket && (
            <Stack gap="md">
              {/* Client Info */}
              <Box>
                <Text size="sm" fw={600} mb="xs">
                  Informations client
                </Text>
                <Group gap="xs">
                  <IconUser size={16} />
                  <Text size="sm">{selectedTicket.customerName}</Text>
                </Group>
                <Group gap="xs" mt={4}>
                  <IconMail size={16} />
                  <Text size="sm">{selectedTicket.customerEmail}</Text>
                </Group>
                {selectedTicket.orderId && (
                  <Group gap="xs" mt={4}>
                    <IconCategory size={16} />
                    <Text size="sm">Commande: {selectedTicket.orderId}</Text>
                  </Group>
                )}
              </Box>

              <Divider />

              {/* Ticket Info */}
              <Box>
                <Text size="sm" fw={600} mb="xs">
                  Détails du ticket
                </Text>
                <Stack gap="xs">
                  <Group>
                    <Text size="sm" c="dimmed" w={100}>
                      Catégorie:
                    </Text>
                    <Badge variant="light">{getCategoryLabel(selectedTicket.category)}</Badge>
                  </Group>
                  <Group>
                    <Text size="sm" c="dimmed" w={100}>
                      Priorité:
                    </Text>
                    {getPriorityBadge(selectedTicket.priority)}
                  </Group>
                  <Group>
                    <Text size="sm" c="dimmed" w={100}>
                      Créé le:
                    </Text>
                    <Text size="sm">
                      {new Date(selectedTicket.createdAt).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </Group>
                </Stack>
              </Box>

              <Divider />

              {/* Subject and Message */}
              <Box>
                <Text size="sm" fw={600} mb="xs">
                  Sujet
                </Text>
                <Text size="sm">{selectedTicket.subject}</Text>
              </Box>

              <Box>
                <Text size="sm" fw={600} mb="xs">
                  Message
                </Text>
                <Paper p="sm" withBorder bg="gray.0">
                  <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                    {selectedTicket.message}
                  </Text>
                </Paper>
              </Box>

              {/* Chatbot Path */}
              {selectedTicket.chatbotPath && selectedTicket.chatbotPath.length > 0 && (
                <>
                  <Divider />
                  <Box>
                    <Text size="sm" fw={600} mb="xs">
                      Parcours chatbot
                    </Text>
                    <Alert color="blue" variant="light">
                      <Text size="xs">
                        Le client a parcouru:{' '}
                        {selectedTicket.chatbotPath.map((step) => getCategoryLabel(step as SupportTicketCategory)).join(' → ')}
                      </Text>
                    </Alert>
                  </Box>
                </>
              )}

              {/* Conversation History */}
              {selectedTicket.messages && selectedTicket.messages.length > 0 && (
                <>
                  <Divider />
                  <Box>
                    <Text size="sm" fw={600} mb="xs">
                      Historique de conversation
                    </Text>
                    <Stack gap="sm">
                      {selectedTicket.messages.map((msg) => (
                        <Paper
                          key={msg.id}
                          p="sm"
                          withBorder
                          bg={msg.from === 'admin' ? 'blue.0' : 'gray.0'}
                        >
                          <Group justify="space-between" mb="xs">
                            <Badge color={msg.from === 'admin' ? 'blue' : 'gray'} size="sm">
                              {msg.from === 'admin' ? 'Administrateur' : 'Client'}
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
                                  <Text size="xs" c="blue" component="a" href={att.url} target="_blank">
                                    {att.name} ({(att.size / 1024).toFixed(1)} KB)
                                  </Text>
                                </Group>
                              ))}
                            </Stack>
                          )}
                        </Paper>
                      ))}
                    </Stack>
                  </Box>
                </>
              )}

              <Divider />

              {/* Envoyer un message dans la conversation */}
              <Box>
                <Text size="sm" fw={600} mb="xs">
                  Envoyer un message
                </Text>
                <Alert color="blue" variant="light" mb="md">
                  <Text size="xs">
                    Envoyez un message dans la conversation. Le client sera notifié par email et pourra répondre si vous activez "Réponse attendue".
                  </Text>
                </Alert>
                <Textarea
                  placeholder="Écrivez votre message au client..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.currentTarget.value)}
                  minRows={4}
                  mb="sm"
                  disabled={sendingMessage}
                />
                <Group>
                  <Button
                    onClick={handleSendMessage}
                    variant="filled"
                    size="sm"
                    loading={sendingMessage}
                    disabled={!newMessage.trim() || sendingMessage}
                    leftSection={<IconMessage size={16} />}
                  >
                    Envoyer le message
                  </Button>
                  <Checkbox
                    label="Réponse attendue (permet au client de répondre)"
                    checked={awaitingResponse}
                    onChange={handleToggleAwaitingResponse}
                    disabled={sendingMessage}
                  />
                </Group>
              </Box>

              <Divider />

              {/* Admin Response (Legacy) */}
              <Box>
                <Text size="sm" fw={600} mb="xs">
                  Réponse administrateur (ancien système)
                </Text>
                <Text size="xs" c="dimmed" mb="sm">
                  Ce champ est conservé pour compatibilité. Utilisez "Envoyer un message" ci-dessus pour les nouvelles conversations.
                </Text>
                <Textarea
                  placeholder="Votre réponse au client..."
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.currentTarget.value)}
                  minRows={4}
                  mb="sm"
                />
                <Button onClick={handleSaveResponse} variant="light" size="sm">
                  Enregistrer la réponse
                </Button>
              </Box>

              {/* Admin Notes */}
              <Box>
                <Text size="sm" fw={600} mb="xs">
                  Notes internes (non visibles par le client)
                </Text>
                <Textarea
                  placeholder="Notes pour l'équipe..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.currentTarget.value)}
                  minRows={3}
                  mb="sm"
                />
                <Button onClick={handleSaveResponse} variant="light" size="sm">
                  Enregistrer les notes
                </Button>
              </Box>

              <Divider />

              {/* Status Actions */}
              <Box>
                <Text size="sm" fw={600} mb="xs">
                  Changer le statut
                </Text>
                <Group>
                  {selectedTicket.status === 'new' && (
                    <Button
                      leftSection={<IconClock size={16} />}
                      color="yellow"
                      onClick={() => handleUpdateStatus(selectedTicket.id, 'in_progress')}
                    >
                      Passer en cours
                    </Button>
                  )}
                  {(selectedTicket.status === 'new' || selectedTicket.status === 'in_progress') && (
                    <Button
                      leftSection={<IconCheck size={16} />}
                      color="green"
                      onClick={() => handleUpdateStatus(selectedTicket.id, 'resolved')}
                    >
                      Marquer comme résolu
                    </Button>
                  )}
                  {selectedTicket.status === 'resolved' && (
                    <Button
                      leftSection={<IconX size={16} />}
                      color="gray"
                      onClick={() => handleUpdateStatus(selectedTicket.id, 'closed')}
                    >
                      Fermer le ticket
                    </Button>
                  )}
                  {selectedTicket.status === 'closed' && (
                    <Button
                      leftSection={<IconRefresh size={16} />}
                      color="blue"
                      onClick={() => handleUpdateStatus(selectedTicket.id, 'new')}
                    >
                      Rouvrir
                    </Button>
                  )}
                </Group>
              </Box>
            </Stack>
          )}
        </Modal>
      </Container>
    </RequireAuth>
  );
}

export default AdminSupportPage;
