package server

import (
	"fmt"
	"net/http"
	"sync"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/oapi-codegen/nethttp-middleware"

	"github.com/infectos/ai-for-developers-project-386/backend/internal/api"
)

type Handler struct {
	mu           sync.Mutex
	meetingTypes []api.MeetingType
}

var _ api.StrictServerInterface = (*Handler)(nil)

func NewHandler() (http.Handler, error) {
	spec, err := api.GetSpec()
	if err != nil {
		return nil, fmt.Errorf("load embedded OpenAPI specification: %w", err)
	}

	router := chi.NewRouter()
	router.Use(middleware.Logger)

	strict := api.NewStrictHandlerWithOptions(&Handler{}, nil, api.StrictHTTPServerOptions{
		RequestErrorHandlerFunc:  invalidRequest,
		ResponseErrorHandlerFunc: internalError,
	})
	router.Group(func(r chi.Router) {
		r.Use(nethttpmiddleware.OapiRequestValidatorWithOptions(spec, &nethttpmiddleware.Options{
			ErrorHandlerWithOpts: validationError,
		}))
		api.HandlerFromMux(strict, r)
	})
	return router, nil
}
