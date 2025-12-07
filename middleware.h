#ifndef MIDDLEWARE_H
#define MIDDLEWARE_H

#include "crow_all.h"

struct CorsMiddleware {
    struct context {};

    void before_handle(crow::request& req, crow::response& res, context& ctx) {
    }

    void after_handle(crow::request& req, crow::response& res, context& ctx) {
        // Autoriser le port 5173
        res.add_header("Access-Control-Allow-Origin", "http://localhost:5173");
        
        res.add_header("Access-Control-Allow-Methods", "GET, POST, DELETE,PUT, OPTIONS");
        
        res.add_header("Access-Control-Allow-Headers", "Content-Type");
    }
};

#endif