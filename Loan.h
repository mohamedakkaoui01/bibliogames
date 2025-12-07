#ifndef LOAN_H
#define LOAN_H

#include "Database.h"
#include "Game.h"
#include <vector>
#include <string>

class Loan {
public:
    static bool borrowGame(Database& db, int userId, int gameId, std::string& message) {

        std::string sql_check = "SELECT id FROM emprunts WHERE id_utilisateur = " + std::to_string(userId) + 
                                " AND id_jeu = " + std::to_string(gameId) + 
                                " AND date_retour IS NULL"; 
        
        MYSQL_RES* res = db.select(sql_check);
        if (res) {
            MYSQL_ROW row = mysql_fetch_row(res);
            if (row) {
                mysql_free_result(res);
                message = "Vous avez deja ce jeu en cours d'emprunt !";
                return false; 
            }
            mysql_free_result(res);
        }

        if (!Game::isAvailable(db, gameId)) {
            message = "Ce jeu n'est plus en stock.";
            return false;
        }

        std::string sql = "INSERT INTO emprunts (id_utilisateur, id_jeu) VALUES (" + std::to_string(userId) + ", " + std::to_string(gameId) + ")";
        
        if (!db.execute(sql)) {
            message = "Erreur technique base de donnees.";
            return false;
        }

        return Game::updateStock(db, gameId, -1);
    }

    static bool returnGame(Database& db, int loanId, int gameId) {
        std::string sql = "UPDATE emprunts SET date_retour = NOW() WHERE id = " + std::to_string(loanId);
        
        if (!db.execute(sql)) return false;

        return Game::updateStock(db, gameId, 1);
    }

    static std::vector<crow::json::wvalue> getUserLoans(Database& db, int userId) {
        std::vector<crow::json::wvalue> loans_list;
        
        std::string sql = "SELECT emprunts.id, jeux.titre, emprunts.date_emprunt, emprunts.date_retour, jeux.id "
                          "FROM emprunts "
                          "JOIN jeux ON emprunts.id_jeu = jeux.id "
                          "WHERE emprunts.id_utilisateur = " + std::to_string(userId) +
                          " ORDER BY emprunts.date_emprunt DESC";

        MYSQL_RES* res = db.select(sql);
        
        if (res) {
            MYSQL_ROW row;
            while ((row = mysql_fetch_row(res))) {
                crow::json::wvalue loan;
                loan["loan_id"] = std::stoi(row[0]);
                loan["game_title"] = row[1];
                loan["loan_date"] = row[2] ? row[2] : "";
                
                if (row[3]) {
                    loan["return_date"] = row[3];
                    loan["status"] = "Rendu";
                } else {
                    loan["return_date"] = nullptr;
                    loan["status"] = "En cours";
                }

                loan["game_id"] = std::stoi(row[4]);
                loans_list.push_back(loan);
            }
            mysql_free_result(res);
        }
        return loans_list;
    }
};
#endif