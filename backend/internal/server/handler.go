package server

import (
	"fmt"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/oapi-codegen/nethttp-middleware"

	"github.com/infectos/ai-for-developers-project-386/backend/internal/api"
)

func NewHandler() (http.Handler, error) {
	spec, err := api.GetSpec()
	if err != nil {
		return nil, fmt.Errorf("load embedded OpenAPI specification: %w", err)
	}

	router := chi.NewRouter()
	router.Use(middleware.Logger)

	strict := api.NewStrictHandler(&Handler{}, nil)
	router.Group(func(r chi.Router) {
		r.Use(nethttpmiddleware.OapiRequestValidator(spec))
		api.HandlerFromMux(strict, r)
	})
	return router, nil
}
