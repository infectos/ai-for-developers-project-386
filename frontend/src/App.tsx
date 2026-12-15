import { Button, Container, Group, Paper, Stack, Text, Title } from '@mantine/core'
import calendar from './calendar.svg'
import './App.css'

export type MeetingType = {
  slug: string
  name: string
  description: string
  minutes: number
}

const exampleTypes: MeetingType[] = [
  {
    slug: 'consultation',
    name: 'Консультация',
    description: 'Обсудим ваш вопрос и наметим следующие шаги.',
    minutes: 30,
  },
]

const duration = new Intl.NumberFormat('ru', {
  style: 'unit',
  unit: 'minute',
  unitDisplay: 'long',
})

function bookingPath(slug: string) {
  return `/book/${slug}`
}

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

function HomePage({ meetingTypes }: { meetingTypes: MeetingType[] }) {
  return (
    <>
      <Title order={1} className="page-title">
        Выберите тип встречи
      </Title>
      <Stack gap="lg">
        {meetingTypes.map(({ slug, name, description, minutes }) => (
          <Paper key={slug} component="article" aria-labelledby={slug} className="meeting-card">
            <Stack gap="sm">
              <Title id={slug} order={2}>
                {name}
              </Title>
              <Duration minutes={minutes} />
              <Text c="#515b73">{description}</Text>
            </Stack>
            <Button
              component="a"
              href={bookingPath(slug)}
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
    </>
  )
}

function BookingPage({ meetingType }: { meetingType?: MeetingType }) {
  return (
    <Stack align="center" gap="lg">
      <Title order={1} className="page-title">
        {meetingType?.name ?? 'Тип встречи не найден'}
      </Title>
      {meetingType && (
        <>
          <Duration minutes={meetingType.minutes} />
          <Text>Выбор времени пока недоступен.</Text>
        </>
      )}
      <Button component="a" href="/" variant="light" color="indigo" size="md" radius="md">
        К выбору типа встречи
      </Button>
    </Stack>
  )
}

export default function App({ meetingTypes = exampleTypes }: { meetingTypes?: MeetingType[] }) {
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
      <img className="illustration" src={calendar} alt="" width="270" height="166" />
      {pathname === '/' ? (
        <HomePage meetingTypes={meetingTypes} />
      ) : (
        <BookingPage
          meetingType={meetingTypes.find((type) => pathname === bookingPath(type.slug))}
        />
      )}
    </Container>
  )
}
