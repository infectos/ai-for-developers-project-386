// @vitest-environment jsdom
import { MantineProvider } from '@mantine/core'
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import App, { type MeetingType } from './App'

afterEach(cleanup)

function openPage(path: string, meetingTypes?: MeetingType[]) {
  window.history.replaceState(null, '', path)
  render(
    <MantineProvider env="test">
      <App meetingTypes={meetingTypes} />
    </MantineProvider>,
  )
}

it('предлагает гостю выбрать консультацию на главной', () => {
  openPage('/')

  screen.getByRole('heading', { level: 1, name: 'Выберите тип встречи' })
  screen.getByRole('heading', { name: 'Консультация' })
  screen.getByText('30 минут')
  screen.getByText('Обсудим ваш вопрос и наметим следующие шаги.')
  const link = screen.getByRole('link', { name: /Записаться/ })
  expect(link.getAttribute('href')).toBe('/book/consultation')
})

it('ведёт на страницу записи для выбранного типа встречи', () => {
  const types = [
    { slug: 'intro', name: 'Знакомство', description: 'Обсудим цели.', minutes: 15 },
    { slug: 'review', name: 'Разбор', description: 'Разберём проект.', minutes: 45 },
  ]
  openPage('/', types)

  const card = screen.getByRole('article', { name: 'Разбор' })
  const link = within(card).getByRole<HTMLAnchorElement>('link', { name: /Записаться/ })
  expect(link.pathname).toBe('/book/review')

  cleanup()
  openPage(link.pathname, types)
  screen.getByRole('heading', { name: 'Разбор' })
  screen.getByText('45 минут')
  expect(screen.queryByText('Знакомство')).toBeNull()
})

it('сохраняет тип встречи при прямом открытии ссылки и позволяет вернуться к выбору', () => {
  openPage('/book/consultation')

  screen.getByRole('heading', { name: 'Консультация' })
  screen.getByText('30 минут')
  screen.getByText('Выбор времени пока недоступен.')
  expect(screen.getByRole('link', { name: 'К выбору типа встречи' }).getAttribute('href')).toBe('/')
})

it('предлагает вернуться к выбору, если тип встречи неизвестен', () => {
  openPage('/book/unknown')

  screen.getByRole('heading', { name: 'Тип встречи не найден' })
  expect(screen.getByRole('link', { name: 'К выбору типа встречи' }).getAttribute('href')).toBe('/')
})
