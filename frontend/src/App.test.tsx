// @vitest-environment jsdom
import { MantineProvider } from '@mantine/core'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'
import { meetingTypesApi } from './api/client'
import type { MeetingType } from './api/generated'

const consultation: MeetingType = {
  id: 'consultation',
  name: 'Консультация',
  description: 'Обсудим ваш вопрос и наметим следующие шаги.',
  minutes: 30,
}

const emptyDays = Array.from({ length: 14 }, (_, index) => ({
  date: `2026-12-${16 + index}`,
  slots: [],
}))

const request = vi.fn<typeof fetch>()

afterEach(() => {
  cleanup()
  request.mockReset()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function openPage(path: string) {
  vi.stubGlobal('fetch', request)
  window.history.replaceState(null, '', path)
  render(
    <MantineProvider env="test">
      <App />
    </MantineProvider>,
    { reactStrictMode: true },
  )
}

it('предлагает гостю выбрать консультацию на главной', async () => {
  request.mockResolvedValueOnce(Response.json([consultation]))
  openPage('/')

  screen.getByRole('heading', { level: 1, name: 'Выберите тип встречи' })
  await screen.findByRole('heading', { name: 'Консультация' })
  screen.getByText('30 минут')
  screen.getByText('Обсудим ваш вопрос и наметим следующие шаги.')
  const link = screen.getByRole('link', { name: /Записаться/ })
  expect(link.getAttribute('href')).toBe('/book/consultation')
})

it('ведёт на страницу записи для выбранного типа встречи', async () => {
  const types = [
    { id: 'intro', name: 'Знакомство', description: 'Обсудим цели.', minutes: 15 },
    { id: 'review', name: 'Разбор', description: 'Разберём проект.', minutes: 45 },
  ]
  request.mockResolvedValueOnce(Response.json(types))
  request.mockResolvedValueOnce(Response.json({ meetingType: types[1], days: emptyDays }))
  openPage('/')

  const card = await screen.findByRole('article', { name: 'Разбор' })
  const link = within(card).getByRole<HTMLAnchorElement>('link', { name: /Записаться/ })
  expect(link.pathname).toBe('/book/review')

  cleanup()
  openPage(link.pathname)
  await screen.findByRole('heading', { name: 'Разбор' })
  screen.getByText('45 минут')
  expect(screen.queryByText('Знакомство')).toBeNull()
  expect(request.mock.calls.map(([url]) => url)).toEqual([
    '/api/meeting-types',
    '/api/meeting-types/review/availability',
  ])
})

it('сохраняет тип встречи при прямом открытии ссылки и позволяет вернуться к выбору', async () => {
  const availability = vi.spyOn(meetingTypesApi, 'getAvailability')
  request.mockResolvedValueOnce(Response.json({ meetingType: consultation, days: emptyDays }))
  openPage('/book/consultation')

  screen.getByText('Загружаем календарь…')
  await screen.findByRole('heading', { name: 'Консультация' })
  screen.getByText('30 минут')
  screen.getByText(consultation.description)
  expect(availability).toHaveBeenCalledWith({ id: 'consultation' })
  expect(request).toHaveBeenCalledTimes(1)
  expect(request).toHaveBeenCalledWith(
    '/api/meeting-types/consultation/availability',
    expect.objectContaining({ method: 'GET' }),
  )
  expect(screen.getByRole('link', { name: 'К выбору типа встречи' }).getAttribute('href')).toBe('/')
})

it('позволяет выбрать свободный слот по Москве без создания записи и сменить дату', async () => {
  const days = [
    {
      date: '2026-12-16',
      slots: [{ startsAt: '2026-12-16T07:15:00Z', endsAt: '2026-12-16T07:45:00Z' }],
    },
    emptyDays[1],
    {
      date: '2026-12-18',
      slots: [{ startsAt: '2026-12-18T07:00:00Z', endsAt: '2026-12-18T07:30:00Z' }],
    },
    ...emptyDays.slice(3),
  ]
  request.mockResolvedValueOnce(Response.json({ meetingType: consultation, days }))
  openPage('/book/consultation')

  const friday = await screen.findByRole('button', { name: '18 декабря' })
  expect(screen.getByRole<HTMLButtonElement>('button', { name: '19 декабря' }).disabled).toBe(true)
  fireEvent.click(friday)
  screen.getByRole('button', { name: '18 декабря', pressed: true })
  fireEvent.click(screen.getByRole('button', { name: '10:00–10:30 МСК' }))
  screen.getByRole('button', { name: '10:00–10:30 МСК', pressed: true })

  fireEvent.click(screen.getByRole('button', { name: '16 декабря' }))
  screen.getByRole('button', { name: '10:15–10:45 МСК', pressed: false })
  expect(screen.queryByRole('button', { name: '10:00–10:30 МСК' })).toBeNull()
  fireEvent.click(friday)
  screen.getByRole('button', { name: '10:00–10:30 МСК', pressed: false })
  expect(request.mock.calls.map(([, options]) => options?.method)).toEqual(['GET'])
})

it('показывает все даты и ссылку возврата, если окно записи пусто', async () => {
  request.mockResolvedValueOnce(Response.json({ meetingType: consultation, days: emptyDays }))
  openPage('/book/consultation')

  await screen.findByText('На ближайшие 14 дней свободного времени нет')
  const dates = screen.getAllByRole<HTMLButtonElement>('button', { name: /декабря/ })
  expect(dates).toHaveLength(14)
  expect(dates.every((date) => date.disabled)).toBe(true)
  expect(screen.getByRole('link', { name: 'К выбору типа встречи' }).getAttribute('href')).toBe('/')
})

it.each([
  ['unknown', 404, 'MEETING_TYPE_NOT_FOUND'],
  ['BAD', 400, 'INVALID_REQUEST'],
] as const)(
  'предлагает вернуться к выбору при ошибке ссылки /book/%s',
  async (id, status, code) => {
    request.mockResolvedValueOnce(Response.json({ code, message: 'Ошибка ссылки' }, { status }))
    openPage(`/book/${id}`)

    await screen.findByRole('heading', { name: 'Тип встречи не найден' })
    expect(screen.getByRole('link', { name: 'К выбору типа встречи' }).getAttribute('href')).toBe(
      '/',
    )
  },
)

it('показывает загрузку, затем пустой список и ссылку для владельца календаря', async () => {
  const list = vi.spyOn(meetingTypesApi, 'listMeetingTypes')
  request.mockResolvedValueOnce(Response.json([]))
  openPage('/')

  screen.getByText('Загружаем типы встреч…')
  await screen.findByText('Типов встреч пока нет')
  expect(screen.queryByRole('article')).toBeNull()
  expect(screen.getByRole('link', { name: 'Владельцу' }).getAttribute('href')).toBe('/owner')
  expect(list).toHaveBeenCalled()
  expect(request).toHaveBeenCalledWith(
    '/api/meeting-types',
    expect.objectContaining({ method: 'GET' }),
  )
})

it.each([
  {
    path: '/',
    url: '/api/meeting-types',
    message: 'Не удалось загрузить типы встреч',
    result: [consultation],
  },
  {
    path: '/book/consultation',
    url: '/api/meeting-types/consultation/availability',
    message: 'Не удалось загрузить календарь',
    result: { meetingType: consultation, days: emptyDays },
  },
])(
  'после сбоя чтения на $path предлагает повторить запрос',
  async ({ path, url, message, result }) => {
    request.mockResolvedValueOnce(
      Response.json({ code: 'INTERNAL_ERROR', message: 'Ошибка сервера' }, { status: 500 }),
    )
    request.mockResolvedValueOnce(Response.json(result))
    openPage(path)

    await screen.findByText(message)
    expect(screen.queryByText('Типов встреч пока нет')).toBeNull()
    expect(screen.queryByText('Тип встречи не найден')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Повторить' }))

    await screen.findByRole('heading', { name: 'Консультация' })
    expect(request.mock.calls.map(([endpoint, options]) => [endpoint, options?.method])).toEqual([
      [url, 'GET'],
      [url, 'GET'],
    ])
  },
)

function submitMeetingType(values = consultation) {
  openPage('/owner')
  const fields = {
    id: screen.getByLabelText<HTMLInputElement>(/Идентификатор/),
    name: screen.getByLabelText<HTMLInputElement>(/Название/),
    description: screen.getByLabelText<HTMLTextAreaElement>(/Описание/),
    minutes: screen.getByLabelText<HTMLInputElement>(/Длительность/),
  }
  for (const [field, value] of Object.entries(values)) {
    fireEvent.change(fields[field as keyof MeetingType], { target: { value: String(value) } })
  }
  fireEvent.click(screen.getByRole('button', { name: 'Создать тип встречи' }))
  return fields
}

it('создаёт тип встречи без пробелов по краям названия и описания и показывает владельцу ссылку', async () => {
  const create = vi.spyOn(meetingTypesApi, 'createMeetingType')
  const type = { ...consultation, minutes: 20 }
  request.mockResolvedValueOnce(Response.json(type, { status: 201 }))

  submitMeetingType({
    ...type,
    name: ' Консультация ',
    description: '  ' + type.description + '  ',
  })

  const link = await screen.findByRole('link', { name: '/book/consultation' })
  expect(link.getAttribute('href')).toBe('/book/consultation')
  expect(create).toHaveBeenCalledWith({ meetingType: type })
  expect(request).toHaveBeenCalledWith(
    '/api/meeting-types',
    expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
    }),
  )
  expect(JSON.parse(String(request.mock.calls[0][1]?.body))).toEqual(type)
})

it('при занятом идентификаторе предлагает сменить его и сохраняет всю форму', async () => {
  request.mockResolvedValueOnce(
    Response.json(
      {
        code: 'MEETING_TYPE_ID_TAKEN',
        message: 'Этот идентификатор занят. Выберите другой.',
        field: 'id',
      },
      { status: 409 },
    ),
  )

  const fields = submitMeetingType({ ...consultation, name: 'Разбор' })

  await screen.findByText('Идентификатор занят. Укажите другой.')
  expect(fields.id.getAttribute('aria-invalid')).toBe('true')
  expect(fields.id.value).toBe('consultation')
  expect(fields.name.value).toBe('Разбор')
  expect(fields.description.value).toBe(consultation.description)
  expect(fields.minutes.value).toBe('30')
})

it.each([
  { id: 'my--type', name: '   ', description: '   ', minutes: 1.5 },
  { id: 'a'.repeat(65), name: 'а'.repeat(101), description: 'б'.repeat(1001), minutes: 541 },
  { id: 'ABC', name: '', description: '', minutes: 0 },
])('указывает владельцу ошибки у неверных полей без отправки (длительность $minutes)', (input) => {
  const fields = submitMeetingType(input)

  for (const field of Object.values(fields)) {
    expect(field.getAttribute('aria-invalid')).toBe('true')
  }
  expect(fields.name.value).toBe(input.name)
  expect(request).not.toHaveBeenCalled()
})

it.each(['потере ответа', 'ошибке 500'])(
  'при %s сообщает о неизвестном результате и обновляет типы встреч только через GET',
  async (failure) => {
    if (failure === 'потере ответа') {
      request.mockRejectedValueOnce(new TypeError('Network error'))
    } else {
      request.mockResolvedValueOnce(
        Response.json({ code: 'INTERNAL_ERROR', message: 'Ошибка сервера' }, { status: 500 }),
      )
    }
    request.mockResolvedValueOnce(Response.json([consultation]))

    const fields = submitMeetingType()

    await screen.findByText('Результат создания неизвестен.')
    expect(fields.name.value).toBe('Консультация')
    fireEvent.click(screen.getByRole('button', { name: 'Обновить типы встреч' }))

    await screen.findByRole('link', { name: '/book/consultation' })
    expect(request.mock.calls.map(([, options]) => options?.method)).toEqual(['POST', 'GET'])
  },
)

it('показывает ошибку сервера у указанного поля, сохраняя ввод', async () => {
  request.mockResolvedValueOnce(
    Response.json(
      {
        code: 'INVALID_REQUEST',
        message: 'Некорректное название',
        field: 'name',
      },
      { status: 400 },
    ),
  )

  const fields = submitMeetingType()

  await screen.findByText('Некорректное название')
  expect(fields.name.getAttribute('aria-invalid')).toBe('true')
  expect(fields.name.value).toBe('Консультация')
})

it('сообщает об ошибке отправки при неподдерживаемом типе содержимого', async () => {
  request.mockResolvedValueOnce(
    Response.json(
      {
        code: 'UNSUPPORTED_MEDIA_TYPE',
        message: 'Неподдерживаемый тип содержимого',
      },
      { status: 415 },
    ),
  )

  const fields = submitMeetingType()

  await screen.findByText('Не удалось отправить форму.')
  expect(fields.name.value).toBe('Консультация')
})

it('при обновлении после сбоя отличает другой тип встречи с тем же идентификатором', async () => {
  request.mockRejectedValueOnce(new TypeError('Network error'))
  request.mockResolvedValueOnce(Response.json([consultation]))

  const fields = submitMeetingType({ ...consultation, minutes: 45 })
  fireEvent.click(await screen.findByRole('button', { name: 'Обновить типы встреч' }))

  await screen.findByText('Идентификатор занят. Укажите другой.')
  expect(fields.minutes.value).toBe('45')
  expect(screen.queryByRole('link', { name: '/book/consultation' })).toBeNull()
})
