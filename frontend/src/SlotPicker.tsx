import { useState } from 'react'
import { Paper, Stack, Text, Title } from '@mantine/core'
import type { Day, Slot } from './api/generated'

// SDK хранит календарную дату как полночь в часовом поясе устройства.
const dayLabel = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' })
const weekday = new Intl.DateTimeFormat('ru', { weekday: 'short' })
const shortDate = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short' })
const time = new Intl.DateTimeFormat('ru', {
  timeZone: 'Europe/Moscow',
  hour: '2-digit',
  minute: '2-digit',
})

function slotLabel({ startsAt, endsAt }: Slot) {
  return `${time.format(startsAt)}–${time.format(endsAt)} МСК`
}

export function SlotPicker({ days }: { days: Day[] }) {
  const [selectedDay, setSelectedDay] = useState<Day>()
  const [selectedSlot, setSelectedSlot] = useState<Slot>()
  const empty = days.every((day) => day.slots.length === 0)
  return (
    <Paper className="slot-picker" w="100%">
      <Stack>
        <Title order={2} size="h3">
          {empty ? 'Даты записи' : 'Выберите дату'}
        </Title>
        <div className="dates">
          {days.map((day) => (
            <button
              type="button"
              key={day.date.getTime()}
              aria-label={dayLabel.format(day.date)}
              aria-pressed={day === selectedDay}
              disabled={!day.slots.length}
              onClick={() => {
                if (day !== selectedDay) setSelectedSlot(undefined)
                setSelectedDay(day)
              }}
            >
              <span>{weekday.format(day.date)}</span>
              {shortDate.format(day.date)}
            </button>
          ))}
        </div>
        {empty && <Text role="status">На ближайшие 14 дней свободного времени нет</Text>}
        {selectedDay && (
          <>
            <Title order={2} size="h3">
              Выберите время на {dayLabel.format(selectedDay.date)}
            </Title>
            <Text role="status" c="#515b73" size="sm">
              {selectedSlot && `Выбрано ${slotLabel(selectedSlot)}. `}
              Выбор времени не создаёт запись.
            </Text>
            <div className="slots">
              {selectedDay.slots.map((slot) => (
                <button
                  type="button"
                  key={slot.startsAt.getTime()}
                  aria-pressed={slot === selectedSlot}
                  onClick={() => setSelectedSlot(slot)}
                >
                  {slotLabel(slot)}
                </button>
              ))}
            </div>
          </>
        )}
      </Stack>
    </Paper>
  )
}
