#include "crow_all.h"
#include "Database.h"
#include "User.h"
#include "Game.h"
#include "Loan.h"
#include "middleware.h"

int main() {
    crow::App<CorsMiddleware> app; 
    

    CROW_ROUTE(app, "/register").methods(crow::HTTPMethod::POST)([](const crow::request& req) {
        Database db;
        auto x = crow::json::load(req.body);
        if (!x) return crow::response(400);
        if (User::registerUser(db, x["name"].s(), x["email"].s(), x["password"].s()))
            return crow::response(201, "Compte cree");
        return crow::response(500);
    });


    CROW_ROUTE(app, "/login").methods(crow::HTTPMethod::POST)([](const crow::request& req) {
        Database db;
        auto x = crow::json::load(req.body);
        if (!x) return crow::response(400);
        
        std::string userName; 
        int id = User::login(db, x["email"].s(), x["password"].s(), userName);
        
        if (id != -1) {
            crow::json::wvalue json;
            json["user_id"] = id; 
            json["user_name"] = userName; 
            return crow::response(200, json);
        }
        return crow::response(401, "Email ou mot de passe incorrect");
    });


    CROW_ROUTE(app, "/games")([]() {
        Database db;
        auto games = Game::getAll(db);
        crow::json::wvalue result;
        result["games"] = std::move(games);
        return crow::response(result);
    });


    CROW_ROUTE(app, "/games").methods(crow::HTTPMethod::POST)([](const crow::request& req) {
        Database db;
        auto x = crow::json::load(req.body);
        if (!x) return crow::response(400);

        if (!x.has("admin_id") || !User::isAdmin(db, x["admin_id"].i())) {
            return crow::response(403, "Acces interdit : Admin requis");
        }


        std::string img = x.has("image") ? std::string(x["image"].s()) : "";

        if (Game::create(db, x["title"].s(), x["quantity"].i(), img))
            return crow::response(201, "Jeu ajoute");
        return crow::response(500);
    });


    CROW_ROUTE(app, "/games/<int>").methods(crow::HTTPMethod::DELETE)([](const crow::request& req, int game_id) {
        Database db;
        auto x = crow::json::load(req.body);
        if (!x) return crow::response(400, "JSON requis (admin_id)");

        if (!x.has("admin_id") || !User::isAdmin(db, x["admin_id"].i())) {
            return crow::response(403, "Acces interdit : Admin requis");
        }

        if (Game::deleteGame(db, game_id))
            return crow::response(200, "Jeu supprime");
        
        return crow::response(500, "Erreur suppression");
    });

    CROW_ROUTE(app, "/loan").methods(crow::HTTPMethod::POST)([](const crow::request& req) {
        Database db;
        auto x = crow::json::load(req.body);
        if (!x) return crow::response(400); 

        std::string errorMsg;
        

        if (Loan::borrowGame(db, x["user_id"].i(), x["game_id"].i(), errorMsg)) {
            return crow::response(200, "Jeu emprunte");
        }
        

        return crow::response(400, errorMsg);
    });


    CROW_ROUTE(app, "/return").methods(crow::HTTPMethod::POST)([](const crow::request& req) {
        Database db;
        auto x = crow::json::load(req.body);
        if (Loan::returnGame(db, x["loan_id"].i(), x["game_id"].i()))
            return crow::response(200, "Jeu retourne");
        return crow::response(500);
    });


    CROW_ROUTE(app, "/user/<int>/loans")([](int user_id) {
        Database db;
        std::vector<crow::json::wvalue> history = Loan::getUserLoans(db, user_id);
        
        crow::json::wvalue result;
        result["loans"] = std::move(history);
        
        return crow::response(result);
    });

    CROW_ROUTE(app, "/games/<int>").methods(crow::HTTPMethod::PUT)([](const crow::request& req, int game_id) {
        Database db;
        auto x = crow::json::load(req.body);
        if (!x) return crow::response(400);

        if (!x.has("admin_id") || !User::isAdmin(db, x["admin_id"].i())) {
            return crow::response(403, "Acces interdit : Admin requis");
        }

        std::string title = x.has("title") ? std::string(x["title"].s()) : "";
        int quantity = x.has("quantity") ? x["quantity"].i() : 0;
        std::string image = x.has("image") ? std::string(x["image"].s()) : "";

        if (Game::update(db, game_id, title, quantity, image))
            return crow::response(200, "Jeu mis a jour");
        
        return crow::response(500, "Erreur mise a jour");
    });

    app.port(18080).multithreaded().run();
}