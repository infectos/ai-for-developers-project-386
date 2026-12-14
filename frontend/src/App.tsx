import { CheckIcon, Container, Group, Loader, Stack, Text, Title } from '@mantine/core'
import { useEffect, useState } from 'react'
import { healthApi } from './api/client'
import { HealthResponseStatusEnum } from './api/generated'

type HealthState = 'loading' | 'success' | 'error'

export default function App() {
  const [health, setHealth] = useState<HealthState>('loading')

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function checkHealth() {
      try {
        const response = await healthApi.getHealth({ signal })
        if (!signal.aborted) {
          setHealth(response.status === HealthResponseStatusEnum.Ok ? 'success' : 'error')
        }
      } catch {
        if (!signal.aborted) {
          setHealth('error')
        }
      }
    }

    void checkHealth()
    return () => controller.abort()
  }, [])

  return (
    <Container component="main" size="xs" py="4rem">
      <Stack align="center" ta="center">
        <Title order={1} fz={{ base: 28, sm: 34 }}>
          Календарь звонков
        </Title>
        <Group role="status" justify="center" gap="xs">
          {health === 'loading' && (
            <>
              <Loader size="sm" aria-hidden="true" />
              <Text>Проверяем доступность API…</Text>
            </>
          )}
          {health === 'success' && (
            <Group gap="xs" c="teal.9">
              <CheckIcon size={16} aria-hidden="true" />
              <Text fw={500}>API доступен</Text>
            </Group>
          )}
          {health === 'error' && (
            <Text c="red.9">
              Не удалось проверить доступность API. Обновите страницу, чтобы повторить.
            </Text>
          )}
        </Group>
      </Stack>
    </Container>
  )
}
