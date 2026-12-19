import { useEffect, useState } from 'react'
import { Anchor, Button, Container, Group, Paper, Stack, Text, Title } from '@mantine/core'
import { meetingTypesApi, readApiError } from './api/client'
import type { Availability, MeetingType } from './api/generated'
import { bookingPath } from './bookingPath'
import { SlotPicker } from './SlotPicker'
import { OwnerPage } from './OwnerPage'
import calendar from './calendar.svg'
import './App.css'

const duration = new Intl.NumberFormat('ru', {
  style: 'unit',
  unit: 'minute',
  unitDisplay: 'long',
})

function Duration({ minutes }: { minutes: number }) {
  return (
    <Group gap={6} className="duration">
      <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      {duration.format(minutes)}
    </Group>
  )
}

function MeetingCards({ meetingTypes }: { meetingTypes: MeetingType[] }) {
  if (!meetingTypes.length) return <Text ta="center">Типов встреч пока нет</Text>

  return (
    <Stack gap="lg">
      {meetingTypes.map(({ id, name, description, minutes }) => (
        <Paper
          key={id}
          component="article"
          aria-labelledby={`meeting-${id}`}
          className="meeting-card"
        >
          <Stack gap="sm">
            <Title id={`meeting-${id}`} order={2}>
              {name}
            </Title>
            <Duration minutes={minutes} />
            <Text c="#515b73">{description}</Text>
          </Stack>
          <Button
            component="a"
            href={bookingPath(id)}
            aria-label={`Записаться — ${name}`}
            size="md"
            radius="md"
            color="#5144d7"
            rightSection={
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h16m-7-7 7 7-7 7" />
              </svg>
            }
          >
            Записаться
          </Button>
        </Paper>
      ))}
    </Stack>
  )
}

function BookingPage({ availability }: { availability?: Availability }) {
  const meetingType = availability?.meetingType
  return (
    <Stack align="center" gap="md" mt="xl">
      <Title order={1} className="page-title">
        {meetingType?.name ?? 'Тип встречи не найден'}
      </Title>
      {availability && meetingType && (
        <>
          <Duration minutes={meetingType.minutes} />
          <Text ta="center" c="#515b73" style={{ overflowWrap: 'anywhere' }}>
            {meetingType.description}
          </Text>
          <SlotPicker days={availability.days} />
        </>
      )}
      <Button component="a" href="/" variant="light" color="indigo" size="md" radius="md">
        К выбору типа встречи
      </Button>
    </Stack>
  )
}

type GuestContent = MeetingType[] | Availability | 'loading' | 'error' | 'not-found'

function GuestPage({ pathname }: { pathname: string }) {
  const id = /^\/book\/([^/]+)$/.exec(pathname)?.[1]
  const [content, setContent] = useState<GuestContent>(
    pathname === '/' || id ? 'loading' : 'not-found',
  )

  useEffect(() => {
    if (content !== 'loading') return

    let active = true
    // В StrictMode первый эффект отменяется до отправки запроса.
    queueMicrotask(async () => {
      if (!active) return
      try {
        const result = id
          ? await meetingTypesApi.getAvailability({ id })
          : await meetingTypesApi.listMeetingTypes()
        if (active) setContent(result)
      } catch (error) {
        const problem = await readApiError(error)
        if (!active) return
        if (
          id &&
          (problem?.code === 'MEETING_TYPE_NOT_FOUND' || problem?.code === 'INVALID_REQUEST')
        ) {
          setContent('not-found')
        } else {
          setContent('error')
        }
      }
    })
    return () => {
      active = false
    }
  }, [content, id])

  if (content === 'not-found') return <BookingPage />
  if (content === 'error') {
    return (
      <Stack align="center">
        <Text role="alert">
          {id ? 'Не удалось загрузить календарь' : 'Не удалось загрузить типы встреч'}
        </Text>
        <Button onClick={() => setContent('loading')} color="#5144d7">
          Повторить
        </Button>
      </Stack>
    )
  }
  if (content === 'loading')
    return (
      <Text role="status" ta="center">
        {id ? 'Загружаем календарь…' : 'Загружаем типы встреч…'}
      </Text>
    )
  if (Array.isArray(content)) return <MeetingCards meetingTypes={content} />
  return <BookingPage availability={content} />
}

export default function App() {
  const { pathname } = window.location
  return (
    <Container size={800} component="main" className="calendar">
      <Group gap="xs" justify="center" fw={700} fz="lg">
        <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
          <rect width="30" height="30" rx="9" fill="#5144d7" stroke="none" />
          <path
            stroke="white"
            d="M7 12h16M11 6v4m8-4v4M9 8h12q2 0 2 2v11q0 2-2 2H9q-2 0-2-2V10q0-2 2-2Zm3 9 2 2 4-4"
          />
        </svg>
        Календарь звонков
      </Group>
      {pathname === '/owner' ? (
        <OwnerPage />
      ) : (
        <>
          {pathname === '/' && (
            <>
              <img className="illustration" src={calendar} alt="" width="270" height="166" />
              <Title order={1} className="page-title">
                Выберите тип встречи
              </Title>
            </>
          )}
          <GuestPage pathname={pathname} />
          {pathname === '/' && (
            <Group justify="center" mt="xl">
              <Anchor href="/owner" c="#5144d7" fw={500}>
                Владельцу
              </Anchor>
            </Group>
          )}
        </>
      )}
    </Container>
  )
}
