import { DataTypes, Model } from "sequelize";
import sequelize from "../config/database";
import Categoria from "./categoriaModel"; 

class Eletronico extends Model {
  public id!: number;
  public nome!: string;
  public marca!: string;
  public categoria_id!: number;
  public descricao?: string;
  public preco_min?: number;
  public preco_max?: number;
  public usuario_id!: number;
}

Eletronico.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    marca: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    categoria_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "categorias",
        key: "id",
      },
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    preco_min: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    preco_max: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    usuario_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: "eletronicos",
    timestamps: false,
  }
);


Eletronico.belongsTo(Categoria, {
  foreignKey: "categoria_id",
  as: "categoria",
});

Categoria.hasMany(Eletronico, {
  foreignKey: "categoria_id",
  as: "eletronicos",
});

export default Eletronico;
