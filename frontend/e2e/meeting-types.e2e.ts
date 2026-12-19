import { expect, type Page } from '@playwright/test'
import { test } from './fixtures.ts'

async function expectConsultation(page: Page) {
  await expect(page).toHaveURL('/book/consultation')
  await expect(page.getByRole('heading', { name: 'Консультация' })).toBeVisible()
  await expect(page.getByText('30 минут')).toBeVisible()
  await expect(page.getByText('Выбор времени пока недоступен')).toBeVisible()
}

test('Владелец создаёт тип встречи, гость выбирает его на главной или по прямой ссылке', async ({
  browser,
  baseURL,
  page,
}) => {
  await page.goto('/')
  await expect(page.getByText('Типов встреч пока нет')).toBeVisible()
  const owner = await browser.newPage({ baseURL })
  await owner.goto('/')
  await owner.getByRole('link', { name: 'Владельцу' }).click()
  await expect(owner).toHaveURL('/owner')

  const id = owner.getByLabel(/Идентификатор/)
  const name = owner.getByLabel(/Название/)
  const description = owner.getByLabel(/Описание/)
  const minutes = owner.getByLabel(/Длительность/)
  const create = owner.getByRole('button', { name: 'Создать тип встречи' })
  const details = 'Обсудим ваш вопрос и наметим следующие шаги.'
  await id.fill('consultation')
  await name.fill('Консультация')
  await description.fill(details)
  await minutes.fill('30')
  await create.click()
  await expect(owner.getByRole('link', { name: '/book/consultation' })).toHaveAttribute(
    'href',
    '/book/consultation',
  )

  await name.fill('Знакомство')
  await create.click()
  await expect(owner.getByText('Идентификатор занят. Укажите другой.')).toBeVisible()
  await expect(id).toHaveValue('consultation')
  await expect(name).toHaveValue('Знакомство')
  await expect(description).toHaveValue(details)
  await expect(minutes).toHaveValue('30')
  await owner.close()

  await page.reload()
  const card = page.getByRole('article')
  await expect(card).toHaveCount(1)
  await expect(card.getByRole('heading', { name: 'Консультация' })).toBeVisible()
  await expect(card.getByText(details)).toBeVisible()
  await expect(card.getByText('30 минут')).toBeVisible()
  await card.getByRole('link', { name: /Записаться/ }).click()
  await expectConsultation(page)

  await page.goto('/book/unknown')
  await expect(page.getByText('Тип встречи не найден')).toBeVisible()
  await page.getByRole('link', { name: 'К выбору типа встречи' }).click()
  await expect(page).toHaveURL('/')
  await expect(card).toHaveAccessibleName('Консультация')

  await page.goto('/book/consultation')
  await expectConsultation(page)
  await page.reload()
  await expectConsultation(page)
})
