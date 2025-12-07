#ifndef DATABASE_H
#define DATABASE_H

#include <mysql/mysql.h>
#include <iostream>
#include <string>

class Database {
private:
    MYSQL* conn;
    // Configuration XAMPP (IP 127.0.0.1 pour Linux)
    const char* HOST = "127.0.0.1";
    const char* USER = "root";
    const char* PASS = "";
    const char* DB = "boardgames"; 
    unsigned int PORT = 3306;

public:
    Database() {
        conn = mysql_init(NULL);
        if (!mysql_real_connect(conn, HOST, USER, PASS, DB, PORT, NULL, 0)) {
            std::cerr << "Erreur de connexion a la base de donnee: " << mysql_error(conn) << std::endl;
            exit(1);
        } else {
            std::cout << ">> Connecté a la base de donnee" << std::endl;
        }
    }

    ~Database() {
        if (conn) mysql_close(conn);
    }

    // Pour les INSERT, UPDATE, DELETE
    bool execute(std::string query) {
        if (mysql_query(conn, query.c_str())) {
            std::cerr << "Erreur SQL: " << mysql_error(conn) << " | Requete: " << query << std::endl;
            return false;
        }
        return true;
    }

    // Pour les SELECT
    MYSQL_RES* select(std::string query) {
        if (mysql_query(conn, query.c_str())) {
            std::cerr << "Erreur SQL: " << mysql_error(conn) << std::endl;
            return NULL;
        }
        return mysql_store_result(conn);
    }
};
#endif