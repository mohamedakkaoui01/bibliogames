#ifndef USER_H
#define USER_H

#include "Database.h"
#include <string>

class User {
public:
    // Inscription
    static bool registerUser(Database& db, std::string name, std::string email, std::string password) {
        std::string sql = "INSERT INTO utilisateurs (nom, email, mot_de_passe) VALUES ('" + name + "', '" + email + "', '" + password + "')";
        return db.execute(sql);
    }


    static int login(Database& db, std::string email, std::string password, std::string& outName) {
        std::string sql = "SELECT id, nom FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + password + "'";
        MYSQL_RES* res = db.select(sql);
        
        int userId = -1;
        if (res) {
            MYSQL_ROW row = mysql_fetch_row(res);
            if (row) {
                userId = std::stoi(row[0]);
                if (row[1]) outName = row[1]; 
            }
            mysql_free_result(res);
        }
        return userId;
    }

    // Admin Check
    static bool isAdmin(Database& db, int userId) {
        std::string sql = "SELECT role FROM utilisateurs WHERE id = " + std::to_string(userId);
        MYSQL_RES* res = db.select(sql);
        bool is_admin = false;
        if (res) {
            MYSQL_ROW row = mysql_fetch_row(res);
            if (row && std::string(row[0]) == "admin") {
                is_admin = true;
            }
            mysql_free_result(res);
        }
        return is_admin;
    }
};
#endif