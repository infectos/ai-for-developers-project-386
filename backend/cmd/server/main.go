package main

import (
	"io"
	"log"
	"net/http"
	"os"

	"github.com/go-chi/chi/v5"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	router := chi.NewRouter()
	router.Get("/", func(w http.ResponseWriter, r *http.Request) {
		io.WriteString(w, "Backend is running")
	})

	addr := "0.0.0.0:" + port
	log.Printf("Starting backend on %s", addr)
	log.Fatal(http.ListenAndServe(addr, router))
}
