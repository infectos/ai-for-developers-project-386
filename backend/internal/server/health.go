package server

import (
	"context"

	"github.com/infectos/ai-for-developers-project-386/backend/internal/api"
)

type Handler struct{}

var _ api.StrictServerInterface = (*Handler)(nil)

func (*Handler) GetHealth(context.Context, api.GetHealthRequestObject) (api.GetHealthResponseObject, error) {
	return api.GetHealth200JSONResponse{Status: api.Ok}, nil
}
