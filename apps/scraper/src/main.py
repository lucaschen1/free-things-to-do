from src.db.postgres import get_connection


def main():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("SELECT name FROM cities;")
            cities = cursor.fetchall()

            print(cities)


if __name__ == "__main__":
    main()