import { DataTypes, Model } from "sequelize";
import sequelize from "../config/database";


class Categoria extends Model {
  public id!: number;
  public nome!: string;
}

Categoria.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: "categorias",
    timestamps: false,
  }
);




export default Categoria;
