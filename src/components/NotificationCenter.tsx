import { ActionIcon, Badge, Drawer, Group, Indicator, Stack, Text, Title } from '@mantine/core';
import { IconBellRinging } from '@tabler/icons-react';
import { useState } from 'react';
import type { NotificationEvent } from '../api/types';
import { formatEventMessage, formatEventType } from '../i18n';

const formatTime = (value: string) => new Date(value).toLocaleTimeString('ru-RU');

export const NotificationCenter = ({ events }: { events: NotificationEvent[] }) => {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Indicator color="sunset" size={12} offset={4} disabled={events.length === 0}>
        <ActionIcon variant="light" radius="xl" size="lg" onClick={() => setOpened(true)}>
          <IconBellRinging size={20} />
        </ActionIcon>
      </Indicator>
      <Drawer
        opened={opened}
        onClose={() => setOpened(false)}
        position="right"
        size="sm"
        title={<Title order={4}>События в реальном времени</Title>}
      >
        <Stack gap="md">
          {events.length === 0 ? (
            <Text c="dimmed">Пока нет обновлений.</Text>
          ) : (
            events.map((event) => (
              <Stack key={`${event.type}-${event.timestamp}`} gap={4} p="md" style={{
                borderRadius: 16,
                background: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid rgba(33, 51, 54, 0.08)'
              }}>
                <Group justify="space-between">
                  <Badge color="ocean" variant="light">{formatEventType(event.type)}</Badge>
                  <Text size="xs" c="dimmed">{formatTime(event.timestamp)}</Text>
                </Group>
                <Text fw={600}>{formatEventMessage(event)}</Text>
              </Stack>
            ))
          )}
        </Stack>
      </Drawer>
    </>
  );
};
