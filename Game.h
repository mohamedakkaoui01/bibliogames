#ifndef GAME_H
#define GAME_H

#include "Database.h"
#include "crow_all.h"

class Game {
public:

    static std::vector<crow::json::wvalue> getAll(Database& db) {
        std::vector<crow::json::wvalue> games_list;
        MYSQL_RES* res = db.select("SELECT id, titre, quantite, image_url FROM jeux");
        
        if (res) {
            MYSQL_ROW row;
            while ((row = mysql_fetch_row(res))) {
                crow::json::wvalue game;
                game["id"] = std::stoi(row[0]);
                game["title"] = row[1];       
                game["quantity"] = std::stoi(row[2]);
                game["image"] = (row[3] && std::string(row[3]).length() > 0) ? row[3] : "https://via.placeholder.com/150";
                games_list.push_back(game);
            }
            mysql_free_result(res);
        }
        return games_list;
    }


    static bool create(Database& db, std::string title, int quantity, std::string image) {
        if (image.empty()) image = "https://via.placeholder.com/150";
        std::string sql = "INSERT INTO jeux (titre, quantite, image_url) VALUES ('" + title + "', " + std::to_string(quantity) + ", '" + image + "')";
        return db.execute(sql);
    }

    static bool update(Database& db, int gameId, std::string title, int quantity, std::string image) {
       
        std::string sql = "UPDATE jeux SET titre = '" + title + "', quantite = " + std::to_string(quantity);
        
        if (!image.empty()) {
            sql += ", image_url = '" + image + "'";
        }
        
        sql += " WHERE id = " + std::to_string(gameId);
        return db.execute(sql);
    }

    static bool isAvailable(Database& db, int gameId) {
        std::string sql = "SELECT quantite FROM jeux WHERE id = " + std::to_string(gameId);
        MYSQL_RES* res = db.select(sql);
        bool available = false;
        if (res) {
            MYSQL_ROW row = mysql_fetch_row(res);
            if (row && std::stoi(row[0]) > 0) available = true;
            mysql_free_result(res);
        }
        return available;
    }

    static bool updateStock(Database& db, int gameId, int change) {
        std::string oper = (change > 0) ? "+" : "";
        std::string sql = "UPDATE jeux SET quantite = quantite " + oper + std::to_string(change) + " WHERE id = " + std::to_string(gameId);
        return db.execute(sql);
    }

    static bool deleteGame(Database& db, int gameId) {
        std::string sql_clean = "DELETE FROM emprunts WHERE id_jeu = " + std::to_string(gameId);
        if (!db.execute(sql_clean)) return false;
        std::string sql_delete = "DELETE FROM jeux WHERE id = " + std::to_string(gameId);
        return db.execute(sql_delete);
    }
};
#endif