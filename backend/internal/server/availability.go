package server

import (
	"context"
	"time"

	"github.com/oapi-codegen/runtime/types"

	"github.com/infectos/ai-for-developers-project-386/backend/internal/api"
)

const (
	windowDays = 14
	startStep  = 15 * time.Minute
)

func (h *Handler) GetAvailability(_ context.Context, req api.GetAvailabilityRequestObject) (api.GetAvailabilityResponseObject, error) {
	h.mu.Lock()
	defer h.mu.Unlock()

	for _, meetingType := range h.meetingTypes {
		if meetingType.Id == req.Id {
			now := h.now().In(h.moscow)
			days := make([]api.Day, windowDays)
			duration := time.Duration(meetingType.Minutes) * time.Minute
			for i := range days {
				date := now.AddDate(0, 0, i)
				days[i] = api.Day{
					Date:  types.Date{Time: date},
					Slots: freeSlots(date, now, duration),
				}
			}
			return api.GetAvailability200JSONResponse{MeetingType: meetingType, Days: days}, nil
		}
	}
	return api.GetAvailability404JSONResponse{
		Code: api.MEETINGTYPENOTFOUND, Message: "Тип встречи не найден.", Field: new("id"),
	}, nil
}

func freeSlots(date, now time.Time, duration time.Duration) []api.Slot {
	slots := []api.Slot{}
	if date.Weekday() == time.Saturday || date.Weekday() == time.Sunday {
		return slots
	}
	year, month, day := date.Date()
	open := time.Date(year, month, day, 9, 0, 0, 0, date.Location())
	closeAt := time.Date(year, month, day, 18, 0, 0, 0, date.Location())
	for start := open; !start.Add(duration).After(closeAt); start = start.Add(startStep) {
		if start.After(now) {
			slots = append(slots, api.Slot{StartsAt: start.UTC(), EndsAt: start.Add(duration).UTC()})
		}
	}
	return slots
}
