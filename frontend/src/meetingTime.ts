import type { Slot } from './api/generated'

export const meetingDate = new Intl.DateTimeFormat('ru', {
  timeZone: 'Europe/Moscow',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const time = new Intl.DateTimeFormat('ru', {
  timeZone: 'Europe/Moscow',
  hour: '2-digit',
  minute: '2-digit',
})

export function slotLabel({ startsAt, endsAt }: Slot) {
  return `${time.format(startsAt)}–${time.format(endsAt)} МСК`
}
