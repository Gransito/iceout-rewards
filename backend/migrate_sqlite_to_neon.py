
import sqlite3
from datetime import datetime
from pathlib import Path

from sqlalchemy import Boolean, DateTime, Enum, insert, inspect, text

from app.database import Base, engine
from app import models


SOURCE_DB = Path(__file__).with_name("iceout_rewards.db")

EXPECTED = {
    "users": 4,
    "customers": 2,
    "loyalty_cards": 2,
    "stamp_transactions": 8,
    "reward_redemptions": 5,
}


def convert_value(column, value):
    if value is None:
        return None

    if isinstance(column.type, DateTime) and isinstance(value, str):
        return datetime.fromisoformat(value)

    if isinstance(column.type, Boolean):
        return bool(value)

    if isinstance(column.type, Enum) and isinstance(value, str):
        return column.type.enum_class(value)

    return value


def main():
    if not SOURCE_DB.exists():
        raise FileNotFoundError(f"No existe la base: {SOURCE_DB}")

    source = sqlite3.connect(SOURCE_DB)
    source.row_factory = sqlite3.Row

    try:
        integrity = source.execute(
            "PRAGMA integrity_check"
        ).fetchone()[0]

        if integrity != "ok":
            raise RuntimeError(f"SQLite no está íntegra: {integrity}")

        print("1. Verificando origen SQLite...")

        source_counts = {}

        for table_name, expected_count in EXPECTED.items():
            count = source.execute(
                f"SELECT COUNT(*) FROM {table_name}"
            ).fetchone()[0]

            source_counts[table_name] = count
            print(f"   {table_name}: {count}")

            if count != expected_count:
                raise RuntimeError(
                    f"Cantidad inesperada en {table_name}: {count}"
                )

        print("\n2. Verificando destino Neon...")

        inspector = inspect(engine)
        existing_tables = set(inspector.get_table_names())

        required_tables = set(EXPECTED)

        if not required_tables.issubset(existing_tables):
            raise RuntimeError(
                "Faltan tablas en Neon. No se realizará la migración."
            )

        with engine.connect() as conn:
            for table_name in EXPECTED:
                count = conn.execute(
                    text(f"SELECT COUNT(*) FROM {table_name}")
                ).scalar_one()

                print(f"   {table_name}: {count}")

                if count != 0:
                    raise RuntimeError(
                        f"La tabla {table_name} no está vacía. "
                        "Migración cancelada para evitar duplicados."
                    )

        print("\n3. Preparando esquema...")

        Base.metadata.create_all(bind=engine)

        print("   Esquema verificado.")

        print("\n4. Copiando registros...")

        with engine.begin() as destination:
            for table in Base.metadata.sorted_tables:
                table_name = table.name

                if table_name not in EXPECTED:
                    continue

                rows = source.execute(
                    f"SELECT * FROM {table_name}"
                ).fetchall()

                mappings = []

                for row in rows:
                    mapping = {}

                    for column in table.columns:
                        mapping[column.name] = convert_value(
                            column,
                            row[column.name]
                        )

                    mappings.append(mapping)

                if mappings:
                    destination.execute(insert(table), mappings)

                print(f"   {table_name}: {len(mappings)} copiados")

            print("\n5. Verificando destino...")

            for table_name, expected_count in EXPECTED.items():
                count = destination.execute(
                    text(f"SELECT COUNT(*) FROM {table_name}")
                ).scalar_one()

                print(f"   {table_name}: {count}")

                if count != expected_count:
                    raise RuntimeError(
                        f"Verificación fallida en {table_name}: "
                        f"{count} != {expected_count}"
                    )

        print("\nMIGRACIÓN COMPLETADA")
        print("Los registros de SQLite se copiaron a Neon.")
        print("La base SQLite original permanece intacta.")

    finally:
        source.close()
        engine.dispose()


if __name__ == "__main__":
    main()
